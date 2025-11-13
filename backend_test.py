import requests
import sys
import json
from datetime import datetime

class EduChainAPITester:
    def __init__(self, base_url="https://blockaid-edu.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.student_token = None
        self.donor_token = None
        self.student_user = None
        self.donor_user = None
        self.test_request_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.text else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            return False, {}

    def test_student_registration(self):
        """Test student registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        student_data = {
            "name": f"Test Student {timestamp}",
            "email": f"student{timestamp}@test.com",
            "password": "testpass123",
            "role": "student"
        }
        
        success, response = self.run_test(
            "Student Registration",
            "POST",
            "auth/register",
            200,
            data=student_data
        )
        
        if success and 'token' in response:
            self.student_token = response['token']
            self.student_user = response['user']
            return True
        return False

    def test_donor_registration(self):
        """Test donor registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        donor_data = {
            "name": f"Test Donor {timestamp}",
            "email": f"donor{timestamp}@test.com", 
            "password": "testpass123",
            "role": "donor"
        }
        
        success, response = self.run_test(
            "Donor Registration",
            "POST",
            "auth/register",
            200,
            data=donor_data
        )
        
        if success and 'token' in response:
            self.donor_token = response['token']
            self.donor_user = response['user']
            return True
        return False

    def test_student_login(self):
        """Test student login"""
        if not self.student_user:
            return False
            
        login_data = {
            "email": self.student_user['email'],
            "password": "testpass123",
            "role": "student"
        }
        
        success, response = self.run_test(
            "Student Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        return success

    def test_donor_login(self):
        """Test donor login"""
        if not self.donor_user:
            return False
            
        login_data = {
            "email": self.donor_user['email'],
            "password": "testpass123",
            "role": "donor"
        }
        
        success, response = self.run_test(
            "Donor Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        return success

    def test_get_current_user(self):
        """Test getting current user info"""
        success, response = self.run_test(
            "Get Current User (Student)",
            "GET",
            "auth/me",
            200,
            token=self.student_token
        )
        return success

    def test_create_funding_request(self):
        """Test creating a funding request"""
        request_data = {
            "title": "Help with exam fees",
            "description": "I need help paying for my final exam registration fees to complete my degree.",
            "amount_needed": 25.00,
            "category": "exam_fees"
        }
        
        success, response = self.run_test(
            "Create Funding Request",
            "POST",
            "requests",
            200,
            data=request_data,
            token=self.student_token
        )
        
        if success and 'id' in response:
            self.test_request_id = response['id']
            return True
        return False

    def test_get_requests(self):
        """Test getting all requests"""
        success, response = self.run_test(
            "Get All Requests",
            "GET",
            "requests",
            200
        )
        return success

    def test_get_active_requests(self):
        """Test getting active requests"""
        success, response = self.run_test(
            "Get Active Requests",
            "GET",
            "requests?status=active",
            200
        )
        return success

    def test_get_student_requests(self):
        """Test getting requests by student"""
        if not self.student_user:
            return False
            
        success, response = self.run_test(
            "Get Student Requests",
            "GET",
            f"requests?student_id={self.student_user['id']}",
            200
        )
        return success

    def test_get_request_detail(self):
        """Test getting specific request details"""
        if not self.test_request_id:
            return False
            
        success, response = self.run_test(
            "Get Request Detail",
            "GET",
            f"requests/{self.test_request_id}",
            200
        )
        return success

    def test_create_donation(self):
        """Test making a donation"""
        if not self.test_request_id:
            return False
            
        donation_data = {
            "request_id": self.test_request_id,
            "amount": 10.00,
            "payment_method": "upi"
        }
        
        success, response = self.run_test(
            "Create Donation",
            "POST",
            "donations",
            200,
            data=donation_data,
            token=self.donor_token
        )
        return success

    def test_get_donations(self):
        """Test getting donations"""
        success, response = self.run_test(
            "Get All Donations",
            "GET",
            "donations",
            200
        )
        return success

    def test_get_donor_donations(self):
        """Test getting donations by donor"""
        if not self.donor_user:
            return False
            
        success, response = self.run_test(
            "Get Donor Donations",
            "GET",
            f"donations?donor_id={self.donor_user['id']}",
            200
        )
        return success

    def test_get_request_donations(self):
        """Test getting donations for a request"""
        if not self.test_request_id:
            return False
            
        success, response = self.run_test(
            "Get Request Donations",
            "GET",
            f"donations?request_id={self.test_request_id}",
            200
        )
        return success

    def test_get_stats(self):
        """Test getting platform stats"""
        success, response = self.run_test(
            "Get Platform Stats",
            "GET",
            "stats",
            200
        )
        return success

    def test_get_blockchain_records(self):
        """Test getting blockchain records"""
        success, response = self.run_test(
            "Get Blockchain Records",
            "GET",
            "blockchain",
            200
        )
        return success

    def test_unauthorized_access(self):
        """Test unauthorized access scenarios"""
        # Test creating request without token
        request_data = {
            "title": "Unauthorized request",
            "description": "This should fail",
            "amount_needed": 10.00,
            "category": "other"
        }
        
        success, response = self.run_test(
            "Unauthorized Request Creation",
            "POST",
            "requests",
            401,
            data=request_data
        )
        
        # Test donor trying to create request
        success2, response2 = self.run_test(
            "Donor Creating Request (Should Fail)",
            "POST",
            "requests",
            403,
            data=request_data,
            token=self.donor_token
        )
        
        # Test student trying to donate
        if self.test_request_id:
            donation_data = {
                "request_id": self.test_request_id,
                "amount": 5.00,
                "payment_method": "card"
            }
            
            success3, response3 = self.run_test(
                "Student Making Donation (Should Fail)",
                "POST",
                "donations",
                403,
                data=donation_data,
                token=self.student_token
            )
            
            return success and success2 and success3
        
        return success and success2

def main():
    print("🚀 Starting EduChain API Testing...")
    print("=" * 50)
    
    tester = EduChainAPITester()
    
    # Test sequence
    test_sequence = [
        ("Student Registration", tester.test_student_registration),
        ("Donor Registration", tester.test_donor_registration),
        ("Student Login", tester.test_student_login),
        ("Donor Login", tester.test_donor_login),
        ("Get Current User", tester.test_get_current_user),
        ("Create Funding Request", tester.test_create_funding_request),
        ("Get All Requests", tester.test_get_requests),
        ("Get Active Requests", tester.test_get_active_requests),
        ("Get Student Requests", tester.test_get_student_requests),
        ("Get Request Detail", tester.test_get_request_detail),
        ("Create Donation", tester.test_create_donation),
        ("Get All Donations", tester.test_get_donations),
        ("Get Donor Donations", tester.test_get_donor_donations),
        ("Get Request Donations", tester.test_get_request_donations),
        ("Get Platform Stats", tester.test_get_stats),
        ("Get Blockchain Records", tester.test_get_blockchain_records),
        ("Test Unauthorized Access", tester.test_unauthorized_access),
    ]
    
    # Run all tests
    for test_name, test_func in test_sequence:
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
            tester.failed_tests.append({
                "test": test_name,
                "error": str(e)
            })
    
    # Print results
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS")
    print("=" * 50)
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Tests Failed: {len(tester.failed_tests)}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.failed_tests:
        print("\n❌ FAILED TESTS:")
        for i, failure in enumerate(tester.failed_tests, 1):
            print(f"{i}. {failure.get('test', 'Unknown')}")
            if 'error' in failure:
                print(f"   Error: {failure['error']}")
            elif 'expected' in failure:
                print(f"   Expected: {failure['expected']}, Got: {failure['actual']}")
                if 'response' in failure:
                    print(f"   Response: {failure['response']}")
    
    return 0 if len(tester.failed_tests) == 0 else 1

if __name__ == "__main__":
    sys.exit(main())