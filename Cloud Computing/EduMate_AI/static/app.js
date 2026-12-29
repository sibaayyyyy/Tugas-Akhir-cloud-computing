"use strict";
const $ = id => document.getElementById(id);
const titles = {chat:"Chatbot AI", ocr:"Image to Text", audio:"Text to Audio", translate:"Translate"};
const langCodes = {Indonesia:"id-ID", Inggris:"en-US", Jepang:"ja-JP", Korea:"ko-KR", Mandarin:"zh-CN", Arab:"ar-SA", Prancis:"fr-FR", Jerman:"de-DE"};
let history = [], chatting = false, imageFile = null, imageURL = "", translationLanguage = "en-US";
function view(name) {
  document.querySelectorAll(".view").forEach(section => section.hidden = section.id !== "view-"+name);
  document.querySelectorAll(".nav-item").forEach(button => {
    const active = button.dataset.view === name;
    button.classList.toggle("active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  $("page-title").textContent = titles[name];
}
document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => view(button.dataset.view)));
view("chat");

async function api(path, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 105000);
  try {
    const response = await fetch(path, {
      method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload),
      signal:controller.signal
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Permintaan gagal.");
    if (typeof data.text !== "string") throw new Error("Hasil AI tidak valid.");
    return data.text;
  } catch(error) {
    if (error.name === "AbortError") throw new Error("Waktu permintaan habis. Coba lagi.");
    if (error instanceof TypeError) throw new Error("Tidak dapat menghubungi server lokal. Pastikan app.py masih berjalan.");
    throw error;
  } finally { clearTimeout(timer); }
}
async function refreshStatus() {
  $("api-status").textContent = "Memeriksa konfigurasi...";
  $("api-model").textContent = "";
  $("status-dot").className = "dot";
  try {
    const response = await fetch("/api/status");
    if (!response.ok) throw new Error();
    const data = await response.json();
    $("api-status").textContent = data.configured ? "API key terpasang" : "API key belum diatur";
    $("api-model").textContent = data.model;
    $("status-dot").className = "dot " + (data.configured ? "ready" : "failed");
    $("config-alert").hidden = data.configured;
  } catch {
    $("api-status").textContent = "Server tidak terhubung";
    $("status-dot").className = "dot failed";
  }
}
$("refresh-status").addEventListener("click", refreshStatus);
refreshStatus();

async function copyText(text, feedback) {
  if (!text.trim()) { feedback.textContent = "Belum ada hasil untuk disalin."; return; }
  try { await navigator.clipboard.writeText(text); feedback.textContent = "Teks disalin."; }
  catch { feedback.textContent = "Tidak dapat menyalin otomatis. Pilih teks dan tekan Ctrl+C."; }
}
function toAudio(text, language="id-ID") {
  if (!text.trim()) return false;
  if (playing) $("stop-audio").click();
  $("audio-input").value = text;
  $("audio-lang").value = language;
  view("audio");
  $("audio-input").focus();
  return true;
}
function addMessage(role, message, pending=false) {
  const card = document.createElement("div");
  card.className = "message " + role + (pending ? " pending" : "");
  const name = document.createElement("div");
  name.className = "message-name";
  name.textContent = role === "user" ? "Kamu" : "EduMate AI";
  const content = document.createElement("div");
  content.textContent = message;
  card.append(name, content);
  if (role === "model" && !pending) {
    const actions = document.createElement("div");
    actions.className = "message-actions";
    const copy = document.createElement("button");
    copy.textContent = "Salin";
    const audio = document.createElement("button");
    audio.textContent = "Bacakan";
    copy.onclick = () => copyText(message, $("chat-error"));
    audio.onclick = () => toAudio(message);
    actions.append(copy, audio);
    card.append(actions);
  }
  $("messages").append(card);
  $("messages").scrollTop = $("messages").scrollHeight;
  return card;
}
document.querySelectorAll(".suggestion").forEach(button => button.addEventListener("click", () => {
  $("chat-input").value = button.textContent;
  $("chat-input").focus();
}));
$("chat-input").addEventListener("keydown", event => {
  if(event.key === "Enter" && !event.shiftKey && !event.isComposing){
    event.preventDefault();
    if (!chatting) $("chat-form").requestSubmit();
  }
});
$("chat-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (chatting) return;
  const message = $("chat-input").value.trim();
  if (!message) return;
  chatting = true;
  $("send-chat").disabled = $("reset-chat").disabled = true;
  $("chat-error").textContent = "";
  $("chat-empty").hidden = true;
  $("chat-input").value = "";
  const userCard = addMessage("user", message);
  const pending = addMessage("model", "Sedang menyiapkan jawaban…", true);
  try {
    const answer = await api("/api/chat", {message, history:history.slice(-12)});
    pending.remove();
    addMessage("model", answer);
    history.push({role:"user",text:message}, {role:"model",text:answer.slice(0,24000)});
    history = history.slice(-12);
  } catch(error) {
    pending.remove();
    userCard.remove();
    $("chat-error").textContent = error.message;
    if (!$("chat-input").value) $("chat-input").value = message;
    if (!history.length) $("chat-empty").hidden = false;
  } finally {
    chatting = false;
    $("send-chat").disabled = $("reset-chat").disabled = false;
  }
});
$("reset-chat").addEventListener("click", () => {
  if(chatting) return;
  history = [];
  $("messages").querySelectorAll(".message").forEach(el => el.remove());
  $("chat-input").value = "";
  $("chat-error").textContent = "";
  $("chat-empty").hidden = false;
});
function dataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("File tidak dapat dibaca."));
    reader.readAsDataURL(file);
  });
}
$("image-file").addEventListener("change", () => {
  const file = $("image-file").files[0];
  $("ocr-error").textContent = $("ocr-status").textContent = $("ocr-result").value = "";
  imageFile = null;
  $("extract").disabled = true;
  if(imageURL) URL.revokeObjectURL(imageURL);
  imageURL = "";
  $("image-preview").hidden = true;
  $("image-preview").removeAttribute("src");
  $("file-name").textContent = "";
  if(!file) return;
  if(!["image/png","image/jpeg","image/webp"].includes(file.type) || file.size > 5*1024*1024 || !file.size) {
    $("ocr-error").textContent = "Gunakan JPG, PNG, atau WebP yang valid, maksimal 5 MB.";
    $("image-file").value = "";
    return;
  }
  imageFile = file;
  imageURL = URL.createObjectURL(file);
  $("image-preview").src = imageURL;
  $("image-preview").hidden = false;
  $("file-name").textContent = file.name + " · " + Math.ceil(file.size/1024) + " KB";
  $("extract").disabled = false;
});
$("extract").addEventListener("click", async () => {
  if (!imageFile) return;
  $("extract").disabled = $("image-file").disabled = true;
  $("ocr-result").value = $("ocr-error").textContent = "";
  $("ocr-status").textContent = "Sedang membaca gambar…";
  try {
    const url = await dataURL(imageFile);
    $("ocr-result").value = await api("/api/ocr",{image:url.split(",")[1],mime:imageFile.type});
    $("ocr-status").textContent = "Selesai. Periksa kembali hasil transkripsi.";
  } catch(error) { $("ocr-error").textContent = error.message; $("ocr-status").textContent = ""; }
  finally { $("extract").disabled = false; $("image-file").disabled = false; }
});
$("copy-ocr").onclick = () => copyText($("ocr-result").value, $("ocr-status"));
$("download-ocr").onclick = () => {
  const text = $("ocr-result").value;
  if(!text.trim()) { $("ocr-status").textContent = "Belum ada hasil untuk diunduh."; return; }
  const url = URL.createObjectURL(new Blob([text], {type:"text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url; link.download = "hasil-transkripsi.txt";
  document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("ocr-status").textContent = "Unduhan diminta.";
};
$("speak-ocr").onclick = () => { if(!toAudio($("ocr-result").value)) $("ocr-status").textContent = "Belum ada hasil."; };
$("chat-ocr").onclick = () => {
  const text = $("ocr-result").value.trim();
  if(!text) { $("ocr-status").textContent = "Belum ada hasil."; return; }
  $("chat-input").value = ("Jelaskan materi berikut:\n" + text).slice(0,8000);
  if (text.length > 7970) $("chat-error").textContent = "Teks dipotong sesuai batas panjang pertanyaan.";
  view("chat"); $("chat-input").focus();
};

$("translate-action").onclick = async () => {
  const text = $("translate-input").value.trim();
  if(!text) { $("translate-error").textContent = "Masukkan teks terlebih dahulu."; return; }
  const target = $("target-lang").value;
  $("translate-action").disabled = true;
  $("translate-error").textContent = $("translate-result").value = "";
  $("translate-status").textContent = "Sedang menerjemahkan…";
  try {
    $("translate-result").value = await api("/api/translate", {text,target});
    translationLanguage = langCodes[target];
    $("translate-status").textContent = "Terjemahan selesai.";
  } catch(error) { $("translate-error").textContent = error.message; $("translate-status").textContent = ""; }
  finally { $("translate-action").disabled = false; }
};
$("copy-translate").onclick = () => copyText($("translate-result").value, $("translate-status"));
$("speak-translate").onclick = () => { if(!toAudio($("translate-result").value,translationLanguage)) $("translate-status").textContent = "Belum ada hasil."; };

// Text to Audio: pecah teks panjang menjadi potongan pendek agar lebih stabil.
const speech = window.speechSynthesis;
let serial = 0, activeUtterance = null, playing = false;
function audioState(active, label) {
  playing = active;
  $("pause-audio").disabled = $("stop-audio").disabled = !active;
  $("play-audio").disabled = active || !speech;
  $("pause-audio").textContent = "Jeda";
  $("audio-status").textContent = label;
}
if (!speech) audioState(false,"Browser ini tidak mendukung Text to Audio. Coba Edge atau Chrome.");
$("audio-speed").oninput = () => $("speed-label").textContent = Number($("audio-speed").value).toFixed(1)+"×";
$("play-audio").onclick = () => {
  if(!speech) return;
  const text = $("audio-input").value.trim();
  if(!text) { audioState(false,"Masukkan teks terlebih dahulu."); return; }
  const lang = $("audio-lang").value;
  const rate = Number($("audio-speed").value);
  const voiceList = speech.getVoices();
  const voice = voiceList.find(v => v.lang.toLowerCase()===lang.toLowerCase()) || voiceList.find(v=>v.lang.toLowerCase().startsWith(lang.split("-")[0]));
  const chunks = text.match(/[^\s][\s\S]{0,179}(?:\s|$)|[^\s]{1,180}/gu) || [text];
  const token = ++serial;
  speech.cancel();
  if (speech.paused) speech.resume();
  audioState(true,voice ? "Memutar suara…" : "Memutar dengan suara bawaan; suara untuk bahasa ini mungkin belum terpasang.");
  let i = 0;
  function next() {
    if(token !== serial) return;
    if(i >= chunks.length) { activeUtterance = null; audioState(false,"Pembacaan selesai."); return; }
    activeUtterance = new SpeechSynthesisUtterance(chunks[i++]);
    activeUtterance.lang = lang;
    activeUtterance.rate = rate;
    if(voice) activeUtterance.voice = voice;
    activeUtterance.onend = next;
    activeUtterance.onerror = () => {
      if(token === serial) { ++serial; activeUtterance = null; audioState(false,"Suara gagal diputar. Coba bahasa atau browser lain."); }
    };
    speech.speak(activeUtterance);
  }
  next();
};
$("pause-audio").onclick = () => {
  if(!playing || !speech) return;
  if(speech.paused) { speech.resume(); $("pause-audio").textContent = "Jeda"; $("audio-status").textContent = "Memutar suara…"; }
  else { speech.pause(); $("pause-audio").textContent = "Lanjutkan"; $("audio-status").textContent = "Dijeda."; }
};
$("stop-audio").onclick = () => {
  if(!speech) return;
  ++serial; speech.cancel(); activeUtterance = null; audioState(false,"Pembacaan dihentikan.");
};
window.addEventListener("pagehide", () => { ++serial; if(speech) speech.cancel(); if(imageURL) URL.revokeObjectURL(imageURL); });
