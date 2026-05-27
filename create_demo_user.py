import requests
import json

# API endpoint
url = "http://localhost:8000/api/auth/register"

# Demo user data
user_data = {
    "name": "Demo User",
    "email": "demo@skinhealth.com",
    "password": "Demo@123"
}

# Make the request
try:
    response = requests.post(url, json=user_data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    
    if response.status_code == 200:
        print("\n✅ Demo user created successfully!")
        print("\n📧 Email: demo@skinhealth.com")
        print("🔐 Password: Demo@123")
    else:
        print(f"\n❌ Error: {response.json().get('detail', 'Unknown error')}")
except Exception as e:
    print(f"Error: {e}")
