"""
Master script to clean and populate SARAI database with real Arab AI projects
Runs all necessary steps in the correct order
"""
import subprocess
import sys

print("=" * 80)
print("SARAI DATABASE CLEANUP & REAL DATA POPULATION")
print("=" * 80)
print("\nThis script will:")
print("  1. Ensure admin user exists")
print("  2. Delete all fake/test projects")
print("  3. Populate database with 12 REAL Arab AI projects")
print("  4. Create proper relationships (organizations, SDGs, technologies)")
print("\n" + "=" * 80)

response = input("\nProceed with cleanup? (yes/no): ")
if response.lower() not in ['yes', 'y']:
    print("Aborted.")
    sys.exit(0)

print("\n" + "=" * 80)
print("STEP 1: Ensure Admin User")
print("=" * 80)
try:
    subprocess.run([sys.executable, "ensure_admin_user.py"], check=True)
except subprocess.CalledProcessError as e:
    print(f"✗ Failed to ensure admin user: {e}")
    sys.exit(1)

print("\n" + "=" * 80)
print("STEP 2: Clean and Populate Real Projects")
print("=" * 80)
try:
    subprocess.run([sys.executable, "clean_real_projects.py"], check=True)
except subprocess.CalledProcessError as e:
    print(f"✗ Failed to clean and populate: {e}")
    sys.exit(1)

print("\n" + "=" * 80)
print("✅ ALL DONE!")
print("=" * 80)
print("\nYour SARAI database now contains ONLY real Arab AI projects.")
print("\nNext steps:")
print("  1. Start backend: uvicorn app:app --reload")
print("  2. Test API: http://localhost:8000/docs")
print("  3. Check frontend display")
print("=" * 80)
