import sys
sys.path.append('.')
import requests

BASE_URL = "http://localhost:8000"

print("1. Registering...")
r1 = requests.post(f"{BASE_URL}/register", json={"username": "testuser", "password": "password123"})
print(r1.json())

print("2. Logging in...")
r2 = requests.post(f"{BASE_URL}/token", data={"username": "testuser", "password": "password123"})
token = r2.json().get("access_token")
print("Token:", token)

print("3. Fetching Me...")
r3 = requests.get(f"{BASE_URL}/users/me", headers={"Authorization": f"Bearer {token}"})
print(r3.json())

print("4. Fetching Recommendations (intent injection)...")
r4 = requests.get(
    f"{BASE_URL}/recommendations?intent_text=I am looking for gaming gear&top_k=2", 
    headers={"Authorization": f"Bearer {token}"}
)
print("Recommendations:", r4.json()['ids'])
