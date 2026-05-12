"""
Script de débogage pour comprendre le problème des stakeholders
"""
import sqlite3
from app.database import SessionLocal
from app.models.stakeholder import Stakeholder

print("=" * 60)
print("DIAGNOSTIC DES STAKEHOLDERS")
print("=" * 60)

# 1. Vérifier la base de données SQLite directement
print("\n1. Vérification SQLite directe:")
conn = sqlite3.connect('sarai.db')
cursor = conn.cursor()
cursor.execute('SELECT COUNT(*) FROM stakeholders')
count = cursor.fetchone()[0]
print(f"   Nombre de stakeholders dans sarai.db: {count}")
conn.close()

# 2. Vérifier via l'ORM
print("\n2. Vérification via ORM:")
db = SessionLocal()
orm_count = db.query(Stakeholder).count()
print(f"   Nombre de stakeholders via ORM: {orm_count}")

# 3. Tester la requête exacte du router
print("\n3. Test de la requête du router:")
skip = 0
limit = 100
query = db.query(Stakeholder)
result = query.order_by(Stakeholder.name).offset(skip).limit(limit).all()
print(f"   Nombre retourné par la requête: {len(result)}")

# 4. Afficher les 5 premiers
print("\n4. Les 5 premiers stakeholders:")
for s in result[:5]:
    print(f"   - {s.name} ({s.type}, {s.country})")

db.close()

print("\n" + "=" * 60)
print("FIN DU DIAGNOSTIC")
print("=" * 60)
