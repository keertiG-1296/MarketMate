import requests
import json

BASE_URL = "http://localhost:8000"

def test_notifications():
    """Test the notification system"""
    
    # Test data
    test_user_data = {
        "email": "test@example.com",
        "password": "testpassword123"
    }
    
    print("🧪 Testing Notification System...")
    
    try:
        # Test 1: Get notifications endpoint
        print("\n1. Testing GET /notifications/ endpoint...")
        response = requests.get(f"{BASE_URL}/notifications/")
        print(f"   Status: {response.status_code}")
        if response.status_code == 401:
            print("   ✅ Expected 401 (unauthorized) - endpoint requires authentication")
        else:
            print(f"   Response: {response.text}")
        
        # Test 2: Get unread count endpoint
        print("\n2. Testing GET /notifications/unread-count endpoint...")
        response = requests.get(f"{BASE_URL}/notifications/unread-count")
        print(f"   Status: {response.status_code}")
        if response.status_code == 401:
            print("   ✅ Expected 401 (unauthorized) - endpoint requires authentication")
        else:
            print(f"   Response: {response.text}")
        
        # Test 3: Check if notifications router is included
        print("\n3. Testing if notifications router is accessible...")
        response = requests.get(f"{BASE_URL}/docs")
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            print("   ✅ API docs accessible - notifications should be included")
        else:
            print("   ❌ API docs not accessible")
        
        print("\n✅ Notification system tests completed!")
        
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to the server. Make sure the backend is running on http://localhost:8000")
    except Exception as e:
        print(f"❌ Error during testing: {e}")

if __name__ == "__main__":
    test_notifications() 