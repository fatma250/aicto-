import requests

def test_get_projects():
    try:
        response = requests.get("http://localhost:8000/api/projects/")
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            projects = response.json()
            print(f"Number of projects: {len(projects)}")
            if projects:
                print("First project title:", projects[0]['title'])
                print("First project status:", projects[0]['status'])
        else:
            print(f"Error: {response.text}")
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    test_get_projects()
