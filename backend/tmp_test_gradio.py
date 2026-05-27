from gradio_client import Client, handle_file
import os
from dotenv import load_dotenv

load_dotenv()
hf_token = os.getenv("HF_TOKEN")

try:
    print(f"Testing SAM 3D Objects with token: {hf_token[:5]}...")
    client = Client("facebook/sam-3d-objects", hf_token=hf_token)
    print("API Info:")
    client.view_api()
except Exception as e:
    print(f"Error connecting to SAM 3D Objects: {e}")

try:
    print("\nTesting Hunyuan3D-2...")
    client = Client("tencent/Hunyuan3D-2", hf_token=hf_token)
    client.view_api()
except Exception as e:
    print(f"Error connecting to Hunyuan: {e}")
