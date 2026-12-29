"""Fetch only pretrained weights. No photos or reports are sent."""
import hashlib
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import urlopen

MODEL = Path(__file__).parent / 'public' / 'screen.onnx'
URL = 'https://huggingface.co/onnx-community/deepfake_vs_real_image_detection-ONNX/resolve/27f622aab35163c439f6b93722e6bba0711fd6ad/onnx/model_quantized.onnx'
EXPECTED = '5ff8e82ac798012af4fbb9072a2ce5322d98b7b81dd3861c4b04ad8f8d88f79b'

def install():
    print('Downloading optional 87 MB model from Hugging Face…')
    with urlopen(URL,timeout=120) as response:
        data = response.read(87333630)
    if hashlib.sha256(data).hexdigest() != EXPECTED:
        raise ValueError("Model verification failed.")
    with NamedTemporaryFile(dir=MODEL.parent,delete=False) as f:
        f.write(data)
    Path(f.name).replace(MODEL)
    print('Ready. Reload Reclaim AI.')

if __name__ == '__main__':
    install()
