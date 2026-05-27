import requests

files = {'file': ('test.jpg', open('c:\\Users\\haris\\Desktop\\Real-Time Skin Health Digital Twin\\mobile_new\\assets\\icon.png', 'rb'), 'image/jpeg')}
try:
    response = requests.post('http://10.27.159.72:8000/api/scan/analyze', files=files)
    print(f'Status Code: {response.status_code}')
    print(f'Response: {response.text}')
except Exception as e:
    print(f'Error: {e}')
