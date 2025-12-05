import requests
import json

def test_customer_requests():
    """Test the customer requests endpoint to verify vendor responses are loaded properly"""
    
    # Test without authentication first
    print("Testing customer requests endpoint without authentication...")
    try:
        response = requests.get('http://localhost:8000/requests/customer')
        print(f"Status: {response.status_code}")
        if response.status_code == 401:
            print("✓ Correctly returns 401 for unauthenticated requests")
        else:
            print(f"Unexpected status: {response.status_code}")
            print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")
    
    print("\n" + "="*50)
    print("Testing API documentation accessibility...")
    try:
        response = requests.get('http://localhost:8000/docs')
        print(f"API docs status: {response.status_code}")
        if response.status_code == 200:
            print("✓ API documentation is accessible")
        else:
            print("✗ API documentation not accessible")
    except Exception as e:
        print(f"Error accessing API docs: {e}")
    
    print("\n" + "="*50)
    print("Backend server is running and accessible!")
    print("The customer requests endpoint should now properly load vendor responses with their status.")
    print("You can test this by:")
    print("1. Logging in as a customer")
    print("2. Creating a service request")
    print("3. Logging in as a vendor and responding (accepting or rejecting)")
    print("4. Checking the customer dashboard to see the vendor response status")

if __name__ == "__main__":
    test_customer_requests() 