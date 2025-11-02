"""Quick setup verification script"""
import sys
import os


def check_python_version():
    """Check Python version"""
    version = sys.version_info
    print(f"Python version: {version.major}.{version.minor}.{version.micro}")
    if version.major >= 3 and version.minor >= 10:
        print("✓ Python version is compatible (3.10+)")
        return True
    else:
        print("✗ Python version must be 3.10 or higher")
        return False


def check_env_file():
    """Check if .env file exists"""
    if os.path.exists(".env"):
        print("✓ .env file exists")
        return True
    else:
        print("✗ .env file not found")
        print("  Copy .env.example to .env and configure your settings")
        return False


def check_env_variables():
    """Check critical environment variables"""
    from dotenv import load_dotenv
    load_dotenv()

    openai_key = os.getenv("OPENAI_API_KEY")
    db_url = os.getenv("DATABASE_URL")

    issues = []

    if not openai_key or openai_key == "your_openai_api_key_here":
        issues.append("OPENAI_API_KEY not configured")

    if not db_url:
        issues.append("DATABASE_URL not configured")

    if issues:
        print("✗ Environment variables missing:")
        for issue in issues:
            print(f"  - {issue}")
        return False
    else:
        print("✓ Critical environment variables configured")
        return True


def check_database_connection():
    """Check database connectivity"""
    try:
        from sqlalchemy import create_engine, text
        from dotenv import load_dotenv
        load_dotenv()

        db_url = os.getenv("DATABASE_URL")
        engine = create_engine(db_url)

        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))

        print("✓ Database connection successful")
        return True
    except Exception as e:
        print(f"✗ Database connection failed: {str(e)}")
        print("  Ensure PostgreSQL is running and DATABASE_URL is correct")
        return False


def check_pgvector():
    """Check if pgvector extension is available"""
    try:
        from sqlalchemy import create_engine, text
        from dotenv import load_dotenv
        load_dotenv()

        db_url = os.getenv("DATABASE_URL")
        engine = create_engine(db_url)

        with engine.connect() as conn:
            result = conn.execute(text("SELECT * FROM pg_extension WHERE extname = 'vector'"))
            if result.rowcount > 0:
                print("✓ pgvector extension is installed")
                return True
            else:
                print("✗ pgvector extension not found")
                print("  Run: CREATE EXTENSION vector; in your database")
                return False
    except Exception as e:
        print(f"✗ Could not check pgvector: {str(e)}")
        return False


def check_directories():
    """Check if required directories exist"""
    dirs = ["uploads", "logs"]
    all_exist = True

    for dir_name in dirs:
        if os.path.exists(dir_name):
            print(f"✓ {dir_name}/ directory exists")
        else:
            print(f"⚠ {dir_name}/ directory missing (will be created automatically)")

    return True


def main():
    """Run all checks"""
    print("=" * 60)
    print("AI Research Assistant - Setup Verification")
    print("=" * 60)
    print()

    checks = [
        ("Python Version", check_python_version),
        (".env File", check_env_file),
        ("Environment Variables", check_env_variables),
        ("Database Connection", check_database_connection),
        ("pgvector Extension", check_pgvector),
        ("Directories", check_directories),
    ]

    results = []
    for name, check_func in checks:
        print(f"\nChecking {name}...")
        try:
            result = check_func()
            results.append(result)
        except Exception as e:
            print(f"✗ Error during check: {str(e)}")
            results.append(False)

    print("\n" + "=" * 60)
    passed = sum(results)
    total = len(results)
    print(f"Results: {passed}/{total} checks passed")

    if all(results):
        print("\n✓ All checks passed! You're ready to run the application.")
        print("\nStart the server with:")
        print("  uvicorn app.main:app --reload")
    else:
        print("\n✗ Some checks failed. Please fix the issues above.")
        sys.exit(1)


if __name__ == "__main__":
    main()
