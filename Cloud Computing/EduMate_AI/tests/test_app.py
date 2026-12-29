import base64
import json
import os
import threading
import unittest
from unittest.mock import patch, MagicMock
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from http.server import ThreadingHTTPServer
from app import Handler, AppError, chat, image_to_text, translate, generate


class FeatureTests(unittest.TestCase):
    @patch("app.generate")
    def test_chat_history(self, mock):
        mock.return_value = {"text": "Jawaban uji"}
        out = chat({"message": "Apa itu CPM?", "history": [
            {"role":"user","text":"Halo"}, {"role":"model","text":"Halo juga"}]})
        self.assertEqual(out["text"], "Jawaban uji")
        self.assertEqual([x["role"] for x in mock.call_args.args[0]], ["user","model","user"])

    def test_empty_chat(self):
        with self.assertRaises(AppError):
            chat({"message":" "})

    def test_invalid_history(self):
        with self.assertRaises(AppError):
            chat({"message":"Halo","history":[{"role":"model","text":"Halo"}]})

    @patch("app.generate")
    def test_image_payload(self, mock):
        mock.return_value = {"text":"Hasil uji"}
        img = base64.b64encode(b"\x89PNG\r\n\x1a\n").decode()
        out = image_to_text({"mime":"image/png","image":img})
        self.assertEqual(out["text"],"Hasil uji")
        self.assertEqual(mock.call_args.args[0][0]["parts"][0]["inlineData"]["data"],img)

    def test_invalid_image(self):
        with self.assertRaises(AppError):
            image_to_text({"mime":"image/png","image":"aGVsbG8="})

    @patch("app.generate")
    def test_translation(self,mock):
        mock.return_value = {"text":"Good morning"}
        self.assertEqual(translate({"text":"Selamat pagi","target":"Inggris"})["text"],"Good morning")
        self.assertIn("Inggris",mock.call_args.args[1])

    def test_invalid_language(self):
        with self.assertRaises(AppError):
            translate({"text":"Halo","target":"unknown"})

    @patch("app.load_config",return_value=("", "gemini-helium"))
    def test_missing_key(self,_):
        with self.assertRaises(AppError) as context:
            generate([],"test")
        self.assertEqual(context.exception.status,503)

    @patch("app.urlopen")
    @patch("app.load_config",return_value=("fake-test-key", "gemini-helium"))
    def test_rest_response(self,config,mock):
        response = MagicMock()
        response.__enter__.return_value.read.return_value = json.dumps({"candidates":[{"content":{"parts":[{"text":"Internal","thought":True},{"text":"Jawaban"}]}}]}).encode()
        mock.return_value = response
        out = generate([{"role":"user","parts":[{"text":"Halo"}]}],"Tutor")
        self.assertEqual(out["text"],"Jawaban")
        req = mock.call_args.args[0]
        self.assertIn("gemini-helium:generateContent", req.full_url)
        self.assertNotIn("fake-test-key",req.full_url)


class ServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(("127.0.0.1",0),Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever,daemon=True)
        cls.thread.start()
        cls.base = f"http://127.0.0.1:{cls.server.server_port}"

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()

    def test_static(self):
        for path in ("/","/style.css","/app.js"):
            with urlopen(self.base+path) as result:
                self.assertEqual(result.status,200)
                self.assertTrue(result.read())

    def test_secret_not_served(self):
        with self.assertRaises(HTTPError) as result:
            urlopen(self.base+"/.env")
        self.assertEqual(result.exception.code,404)

    @patch("app.load_config",return_value=("test-secret","test-model"))
    def test_status_hides_key(self,_):
        with urlopen(self.base+"/api/status") as result:
            data = json.load(result)
        self.assertEqual(data,{"configured":True,"model":"test-model"})

    def test_bad_input(self):
        req = Request(self.base+"/api/chat",data=b'{"message":""}',headers={"Content-Type":"application/json"})
        with self.assertRaises(HTTPError) as result:
            urlopen(req)
        self.assertEqual(result.exception.code,400)

    def test_cross_site_blocked(self):
        req = Request(self.base+"/api/chat",data=b'{"message":"Halo"}',headers={"Content-Type":"application/json","Origin":"https://example.com"})
        with self.assertRaises(HTTPError) as result:
            urlopen(req)
        self.assertEqual(result.exception.code,403)

    @patch("app.generate",return_value={"text":"Respons mock","model":"test-model"})
    def test_successful_chat_endpoint(self,mock):
        req = Request(self.base+"/api/chat",data=b'{"message":"Halo"}',headers={"Content-Type":"application/json"})
        with urlopen(req) as result:
            self.assertEqual(json.load(result)["text"],"Respons mock")


if __name__ == "__main__":
    unittest.main()
