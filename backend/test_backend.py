import requests
import json

def test_backend():
    try:
        # Test health endpoint
        response = requests.get("http://localhost:8000/health")
        print(f"Health check status: {response.status_code}")
        print(f"Health check response: {response.json()}")
        
        # Test root endpoint
        response = requests.get("http://localhost:8000/")
        print(f"Root endpoint status: {response.status_code}")
        print(f"Root endpoint response: {response.json()}")
        
        print("Backend is running successfully!")
        
    except Exception as e:
        print(f"Error testing backend: {e}")

if __name__ == "__main__":
    test_backend() 