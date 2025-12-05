#!/usr/bin/env python3
"""
Test script to verify vendor matching functionality
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_vendor_matching():
    print("🔍 Testing Vendor Matching Functionality")
    print("=" * 50)
    
    # Test 1: Check if backend is running
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print("✅ Backend is running")
        else:
            print("❌ Backend is not responding properly")
            return
    except Exception as e:
        print(f"❌ Cannot connect to backend: {e}")
        return
    
    # Test 2: Check API documentation
    try:
        response = requests.get(f"{BASE_URL}/docs")
        if response.status_code == 200:
            print("✅ API documentation is accessible")
        else:
            print("❌ API documentation not accessible")
    except Exception as e:
        print(f"❌ Cannot access API docs: {e}")
    
    print("\n📋 Manual Testing Steps:")
    print("1. Create a customer account with pincode '580031'")
    print("2. Create a vendor account with:")
    print("   - Services: 'ES02' (Light/Fan Installation & Repair)")
    print("   - Pincode: '580031'")
    print("3. Login as customer and create a service request:")
    print("   - Service: ES02")
    print("   - Pincode: 580031")
    print("4. Login as vendor and check if the request appears")
    
    print("\n🔧 Debugging Commands:")
    print("1. Check backend logs for vendor matching debug output")
    print("2. Check browser console for frontend errors")
    print("3. Verify database has correct vendor data:")
    print("   - Vendor services should contain 'ES02'")
    print("   - Vendor pincode should be '580031'")
    
    print("\n📊 Expected Behavior:")
    print("- Customer creates request with ES02 + pincode 580031")
    print("- Vendor with ES02 + pincode 580031 should see the request")
    print("- Vendor without matching service or pincode should NOT see the request")

if __name__ == "__main__":
    test_vendor_matching() 