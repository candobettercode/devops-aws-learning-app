from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, SessionLocal
from app.models.models import Base, Module, User
from app.routes import auth, modules, progress
from app.seed import SAMPLE_MODULES
from app.auth import hash_password

app = FastAPI(title="DevOps & AWS Learning API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(modules.router)
app.include_router(progress.router)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Seed modules
        if db.query(Module).count() == 0:
            for m in SAMPLE_MODULES:
                db.add(Module(**m))
            db.commit()
            print(f"✅ Seeded {len(SAMPLE_MODULES)} modules")
        else:
            print("ℹ️  Modules already seeded")

        # Ensure admin account exists
        admin = db.query(User).filter(User.email == "admin@admin.com").first()
        if not admin:
            db.add(User(
                name="Admin",
                email="admin@admin.com",
                password=hash_password("admin"),
            ))
            db.commit()
            print("✅ Admin user created  →  email: admin@admin.com  |  password: admin")
        else:
            print("ℹ️  Admin user already exists")
    finally:
        db.close()


@app.get("/")
def root():
    return {"message": "DevOps & AWS Learning API is running 🚀"}
