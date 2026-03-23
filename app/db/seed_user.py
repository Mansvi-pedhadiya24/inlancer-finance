from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.users import User
from app.core.security import hash_password

def seed_data():
    db: Session = SessionLocal()
    try:
        print("--- Seeding Started ---")

        # 1. ADMIN USER
        admin_email = "admin@bank.com"
        admin = db.query(User).filter(User.email == admin_email).first()
        
        if not admin:
            admin = User(
                first_name="System",
                last_name="Admin",
                customer_id=1001,
                email=admin_email,
                phone_code="+91",     # Naya Column
                contact=9999999999,
                password=hash_password("admin123"),
                status=1,
                role="admin"
            )
            db.add(admin)
            db.flush() 
            print(f"Successfully created Admin: {admin_email}")
        else:
            print("Admin already exists.")

        # 2. REGULAR USER
        user_email = "user@gmail.com"
        user = db.query(User).filter(User.email == user_email).first()

        if not user:
            new_user = User(
                first_name="Mansvi",
                last_name="Patel",
                customer_id=2001,
                email=user_email,
                phone_code="+91",     # Naya Column
                contact=8888888888,
                password=hash_password("user123"),
                status=1,
                role="user"
            )
            db.add(new_user)
            db.flush()

            print(f"Successfully created User: {user_email} with Account")
        else:
            print("User already exists.")

        db.commit()
        print("--- Seeding Completed Successfully ---")

    except Exception as e:
        print(f"Error during seeding: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()