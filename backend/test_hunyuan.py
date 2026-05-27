from gradio_client import Client, handle_file
import shutil
import os

def test_hunyuan():
    client = Client("tencent/Hunyuan3D-2")
    
    # Use an existing image from uploads (assuming one exists)
    # The list_dir showed several uploads. Let's pick one or fallback to a dummy.
    # Actually, let's create a dummy image or just try to use one if available
    
    upload_dir = "uploads"
    if not os.path.exists(upload_dir):
        print("Upload dir not found")
        return

    # Find first png/jpg
    test_img = None
    for f in os.listdir(upload_dir):
        if f.lower().endswith(('.png', '.jpg', '.jpeg')):
            test_img = os.path.join(upload_dir, f)
            break
            
    if not test_img:
        print("No test image found")
        return

    print(f"Testing with image: {test_img}")

    try:
        # Based on the API inspection which was garbled but showed 'image', 'steps', etc.
        # Usually standard call:
        # predict(image, steps=30, guidance_scale=5.0, seed=1234, octree_resolution=256, ...)
        # The 'generation_all' endpoint likely takes:
        # image (filepath), caption (str), ...
        
        # Let's try the simplest signature related to image-to-3d
        # It seems to be `/generation_all` or similar.
        # But wait, looking at the garbled output again...
        # predict(caption, image, mv_image_front, ... api_name="/generation_all")
        
        result = client.predict(
                image=handle_file(test_img),
                steps=30,
                guidance_scale=5.0,
                seed=1234,
                octree_resolution=256,
                check_box_rembg=True,
                api_name="/generation_all"
        )
        print("Success:", result)
        
    except Exception as e:
        print("Failed:", e)
        # Try alternate signature if failed
        try:
             # Maybe simpler one?
             print("Trying simpler call...")
             result = client.predict(
                image=handle_file(test_img),
                api_name="/generation_all"
             )
             print("Success:", result)
        except Exception as e2:
             print("Failed simplified:", e2)

if __name__ == "__main__":
    test_hunyuan()
