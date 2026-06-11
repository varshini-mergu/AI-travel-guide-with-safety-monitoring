import requests
import json

def test_recommendation():
    url = "http://localhost:8000/recommend/destination"
    payload = {
        "query": "beach vacation low budget"
    }
    headers = {
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.post(url, json=payload, headers=headers)
        if response.status_code == 200:
            print("✅ Backend Test Passed!")
            print(json.dumps(response.json(), indent=2))
        else:
            print(f"❌ Backend Test Failed: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Connection Error: {e}")

if __name__ == "__main__":
    test_recommendation()
