import os
from gradio_client import Client, handle_file
from dotenv import load_dotenv

load_dotenv()
hf_token = os.getenv("HF_TOKEN")

def check_space(name):
    print(f"\n--- Checking {name} ---")
    try:
        client = Client(name, hf_token=hf_token)
        with open(f"api_info_{name.replace('/', '_')}.txt", 'w') as f:
             f.write(client.view_api(return_format="str"))
        print(f"Saved API info for {name}")
    except Exception as e:
        print(f"Error checking {name}: {e}")

check_space("facebook/sam-3d-objects")
check_space("facebook/sam-3d-body")
check_space("tencent/Hunyuan3D-2")
check_space("ashawkey/LGM") # Another fast one
