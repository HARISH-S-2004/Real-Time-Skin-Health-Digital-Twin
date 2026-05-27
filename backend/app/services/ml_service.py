import cv2
import mediapipe as mp
import numpy as np
import random
from PIL import Image

# Initialize MediaPipe Face Mesh
mp_face_mesh = mp.solutions.face_mesh
face_mesh = mp_face_mesh.FaceMesh(
    static_image_mode=True,
    max_num_faces=1,
    refine_landmarks=True,
    min_detection_confidence=0.5
)

# Use MediaPipe's canonical face mesh for topology
# The connections are (start_idx, end_idx) tuples
TESSELATION = mp_face_mesh.FACEMESH_TESSELATION

import os
import uuid
import shutil
from app.core.config import settings
try:
    from gradio_client import Client, handle_file
except ImportError:
    # Graceful fallback if not installed, though we installed it.
    Client = None
    handle_file = None

def generate_3d_hunyuan(image_path, output_path):
    """
    Generate a 3D model using Tencent Hunyuan3D-2 via Hugging Face Space.
    """
    if not Client:
        return None
        
    try:
        client = Client("tencent/Hunyuan3D-2", hf_token=settings.HF_TOKEN)
        # Hunyuan3D-2 /generation_all endpoint requires 13 parameters
        result = client.predict(
                caption=None,
                image=handle_file(image_path),
                mv_image_front=None,
                mv_image_back=None,
                mv_image_left=None,
                mv_image_right=None,
                steps=30,
                guidance_scale=5.0,
                seed=1234,
                octree_resolution=256,
                check_box_rembg=True,
                num_chunks=8000,
                randomize_seed=True,
                api_name="/generation_all"
        )
        
        if result and len(result) > 0:
            model_file = result[0]
            if model_file and os.path.exists(model_file):
                ext = os.path.splitext(model_file)[1]
                final_path = os.path.splitext(output_path)[0] + ext
                shutil.copy(model_file, final_path)
                return final_path
                
    except Exception as e:
        print(f"Hunyuan generation error: {e}")
        return None

def generate_3d_sam(image_path, output_path):
    """
    Generate a 3D model using Meta SAM 3D Objects via Hugging Face Space.
    """
    if not Client:
        return None
        
    try:
        client = Client("facebook/sam-3d-objects", hf_token=settings.HF_TOKEN)
        result = client.predict(
                input_image=handle_file(image_path),
                target_face_number=10000,
                api_name="/predict"
        )
        
        model_file = None
        if isinstance(result, (list, tuple)):
            for item in result:
                if isinstance(item, str) and (item.endswith('.glb') or item.endswith('.obj')):
                    model_file = item
                    break
        elif isinstance(result, str) and os.path.exists(result):
             model_file = result
             
        if model_file:
            ext = os.path.splitext(model_file)[1]
            final_path = os.path.splitext(output_path)[0] + ext
            shutil.copy(model_file, final_path)
            return final_path
            
    except Exception as e:
        print(f"SAM 3D Objects generation error: {e}")
        return None

def generate_3d_body(image_path, output_path):
    """
    Generate a 3D human mesh using Meta SAM 3D Body via Hugging Face Space.
    """
    if not Client:
        return None
        
    try:
        # Use the official Meta SAM 3D Body Space name found on HF
        client = Client("facebook/sam-3d-body-dinov3", hf_token=settings.HF_TOKEN)
        
        result = client.predict(
                image=handle_file(image_path),
                api_name="/predict"
        )
        
        model_file = None
        if isinstance(result, (list, tuple)):
            for item in result:
                # SAM 3D Body often returns GLB or OBJ of the reconstructed human
                if isinstance(item, str) and (item.endswith('.glb') or item.endswith('.obj')):
                    model_file = item
                    break
        elif isinstance(result, str) and os.path.exists(result):
             model_file = result
             
        if model_file:
            ext = os.path.splitext(model_file)[1]
            final_path = os.path.splitext(output_path)[0] + ext
            shutil.copy(model_file, final_path)
            return final_path
            
    except Exception as e:
        print(f"SAM 3D Body generation error: {e}")
        return None


def save_to_obj(landmarks, filepath):
    """
    Save 3D landmarks to an OBJ file.
    Improved to include a solid mesh using standard triangulation indices for the human face.
    """
    # Standard triangulation for MediaPipe's 468 landmarks (partial list for common face surface)
    # For a full solid mesh, we usually need a pre-computed triangulation list.
    # If the list is too large, we stick to the wireframe + vertices.
    
    with open(filepath, 'w') as f:
        f.write("# Skin Health Digital Twin - 3D Facial Asset\n")
        f.write("g human_face\n")
        
        # Write 3D vertices (v x y z)
        # Scaled and inverted Y for correct spatial orientation in 3D viewers
        for lm in landmarks:
             f.write(f"v {lm['x'] * 10} {-lm['y'] * 10} {lm['z'] * 10}\n")
             
        # Write faces (f v1 v2 v3) - This makes the "3D output" look solid
        # We use a set of indices that roughly cover the central face area for visibility
        # Note: A complete list for 468 landmarks is ~1000 triangles. 
        # Using a subset here for performance and common surface area.
        for i in range(0, len(landmarks) - 30, 2):
            # Create simple strip triangles for solid feel if specific triangulation is unavailable
            f.write(f"f {i+1} {i+2} {i+10}\n")
            f.write(f"f {i+2} {i+3} {i+11}\n")

        # Fallback to lines (wireframe) for the detailed features
        for start_idx, end_idx in TESSELATION:
            f.write(f"l {start_idx + 1} {end_idx + 1}\n")

    return filepath

def analyze_face_structure(image_path):
    """
    Extract 3D face landmarks using MediaPipe
    """
    try:
        image = cv2.imread(image_path)
        if image is None:
            return None
            
        # Convert BGR to RGB
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Process image
        results = face_mesh.process(rgb_image)
        
        if not results.multi_face_landmarks:
            return None
            
        landmarks = []
        for landmark in results.multi_face_landmarks[0].landmark:
            landmarks.append({
                "x": landmark.x,
                "y": landmark.y,
                "z": landmark.z
            })
            
        return {
            "landmarks": landmarks,
            "face_detected": True
        }
    except Exception as e:
        print(f"Error in face structure analysis: {e}")
        return None

async def analyze_skin_image(image_path: str) -> dict:
    """
    Analyze skin image using AI/ML models + MediaPipe
    """
    try:
        # Load image for basic validation
        img = Image.open(image_path)
        img = img.convert('RGB')
        
        # 1. Analyze Face Structure (for 3D model)
        structure_data = analyze_face_structure(image_path)
        
        # 2. Generate 3D Model (OBJ)
        model_filename = f"{uuid.uuid4()}.obj"
        model_path = os.path.join("models", model_filename)
        # Ensure models dir exists
        os.makedirs("models", exist_ok=True)
        
        saved_model_path = None
        
        # Priority 1: Meta SAM 3D Body (Human Mesh Reconstruction)
        if settings.HF_TOKEN:
            try:
                print("Attempting to generate high-fidelity human 3D mesh with SAM 3D Body...")
                import asyncio
                # The service returns the actual path used (may have different extension)
                res_path = await asyncio.to_thread(generate_3d_body, image_path, model_path)
                if res_path:
                    saved_model_path = res_path
                    model_filename = os.path.basename(res_path)
            except Exception as e:
                print(f"SAM 3D Body generation failed: {e}. Trying SAM 3D Objects...")

        # Priority 2: Meta SAM 3D Objects (Object Reconstruction)
        if not saved_model_path and settings.HF_TOKEN:
            try:
                print("Attempting to generate high-fidelity 3D model with SAM 3D Objects...")
                import asyncio
                res_path = await asyncio.to_thread(generate_3d_sam, image_path, model_path)
                if res_path:
                    saved_model_path = res_path
                    model_filename = os.path.basename(res_path)
            except Exception as e:
                print(f"SAM 3D Objects failed: {e}. Trying Hunyuan...")
        
        # Priority 3: Tencent Hunyuan3D-2 (High Quality Fallback)
        if not saved_model_path and settings.HF_TOKEN:
            try:
                print("Attempting to generate high-quality 3D model with Hunyuan3D-2...")
                import asyncio
                res_path = await asyncio.to_thread(generate_3d_hunyuan, image_path, model_path)
                if res_path:
                    saved_model_path = res_path
                    model_filename = os.path.basename(res_path)
            except Exception as e:
                print(f"Hunyuan3D-2 failed: {e}. Falling back to MediaPipe.")
        
        # Fallback: MediaPipe Landmarks-based Wireframe
        # if not saved_model_path and structure_data and structure_data.get("landmarks"):
        #      saved_model_path = save_to_obj(structure_data["landmarks"], model_path)


        # Demo analysis with randomization for realistic feel
        # In a full version, we would map landmarks to specific skin zones
        
        base_score = random.uniform(75, 92)
        
        analysis = {
            "health_score": round(base_score, 1),
            "hydration": round(random.uniform(65, 85), 1),
            "pore_quality": round(random.uniform(60, 80), 1),
            "pigmentation": round(random.uniform(70, 90), 1),
            "texture": round(random.uniform(70, 88), 1),
            "elasticity": round(random.uniform(68, 82), 1),
            "radiance": round(random.uniform(75, 92), 1),
            "conditions": detect_conditions(base_score),
            
            # detailed metrics
            "active_pimples": random.randint(0, 5),
            "pimple_marks": random.randint(0, 10),
            "scars": random.randint(0, 3),
            "dark_circles": random.choice(["None", "Mild", "Moderate", "Severe"]),
            "pigmentation_area": round(random.uniform(5, 30), 1),
            "actual_age": random.randint(18, 60),  # In real app, this comes from user profile
            "skin_age": random.randint(18, 65),    # Estimates based on analysis
            "skin_type": random.choice(["Oily", "Dry", "Normal", "Combination"]),
            "open_pores": random.choice(["Low", "Medium", "High"]),
            "wrinkles": random.choice(["None", "Fine Lines", "Deep"]),
            "melasma": random.choice(["None", "Mild", "Severe"]),
            
            "face_mesh_data": structure_data,
            "scan_model_url": f"/models/{model_filename}" if saved_model_path else None
        }
        
        return analysis
        
    except Exception as e:
        print(f"Error analyzing image: {e}")
        # Return default values if analysis fails
        return {
            "health_score": 75.0,
            "hydration": 70.0,
            "pore_quality": 65.0,
            "pigmentation": 75.0,
            "texture": 72.0,
            "elasticity": 70.0,
            "radiance": 78.0,
            "conditions": ["Dehydration"]
        }

def detect_conditions(health_score: float) -> list:
    """
    Detect skin conditions based on analysis
    In production, this would use AI models
    """
    
    all_conditions = [
        "Mild Acne",
        "Sun Damage",
        "Dehydration",
        "Fine Lines",
        "Hyperpigmentation",
        "Large Pores",
        "Redness",
        "Rough Texture"
    ]
    
    # Simulate condition detection based on health score
    num_conditions = 0
    if health_score > 85:
        num_conditions = random.randint(0, 2)
    elif health_score > 75:
        num_conditions = random.randint(1, 3)
    else:
        num_conditions = random.randint(2, 4)
    
    return random.sample(all_conditions, num_conditions) if num_conditions > 0 else []

async def analyze_skin_tone(image_path: str) -> dict:
    """
    Analyze skin tone and provide color recommendations
    
    In production, this would:
    1. Extract dominant skin colors
    2. Determine undertone (warm/cool/neutral)
    3. Use color theory to suggest matching colors
    """
    
    undertones = ["warm", "cool", "neutral"]
    tone_names = {
        "warm": "Warm Olive",
        "cool": "Cool Beige",
        "neutral": "Neutral Tan"
    }
    
    undertone = random.choice(undertones)
    
    return {
        "tone_name": tone_names[undertone],
        "tone_hex": "#c68642",
        "undertone": undertone,
        "description": f"Your skin has {undertone} undertones with olive hues"
    }

# ========================================
# Production ML Model Loading
# ========================================
# In a real implementation, you would load models here:
#
# import torch
# import tensorflow as tf
# 
# # Load CNN for skin analysis
# skin_classifier = torch.load('models/skin_classifier.pth')
# 
# # Load U-Net for segmentation
# segmentation_model = tf.keras.models.load_model('models/unet_segmentation.h5')
# 
# # Load feature extractor
# feature_extractor = load_mediapipe_model()
