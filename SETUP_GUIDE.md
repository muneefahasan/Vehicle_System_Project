# Setup Guide

Follow these steps to set up and run the Vehicle Information System on your local environment.

## Prerequisites

1.  **Python 3.10+** installed.
2.  **PostgreSQL** installed and running.
3.  **Node.js** (for serving the frontend).

## Step 1: Database Setup

1.  Create a database named `dmt_users` in PostgreSQL manually (using pgAdmin or `CREATE DATABASE dmt_users;`).
2.  Execute the `data_setup.sql` script within that database:
    ```bash
    psql -U postgres -d dmt_users -f data_setup.sql
    ```
    *(Alternatively, copy and paste the contents of `data_setup.sql` into your database query tool and run it.)*

## Step 2: Install Dependencies (Recommended: Virtual Environment)

To avoid version mismatches and conflicts with other projects, it is **highly recommended** to use a Python Virtual Environment.

```bash
# 1. Create a virtual environment (Run this in the project root)
python -m venv venv

# 2. Activate it
# On Windows:
.\venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# 3. Install dependencies for all services
pip install -r auth_service/requirements.txt
pip install -r vehicle_registry_service/requirements.txt
pip install -r anpr_service/requirements.txt
```

## Troubleshooting & Version Mismatches

If you encounter errors like `ModuleNotFoundError` or `VersionMismatch` on another machine, try the following:

### 1. Clear Old Packages
If you are not using a virtual environment, old versions of libraries might cause issues. Uninstall the problematic library and reinstall:
```bash
pip uninstall <library-name>
pip install <library-name>
```

### 2. Dependency Conflicts
If `pip install` fails due to conflicts, use the `--upgrade` flag:
```bash
pip install --upgrade -r requirements.txt
```

### 3. Python Version Issues
This project is optimized for **Python 3.10 or 3.11**. If you are using a much older or newer version, some libraries (especially `easyocr` or `psycopg2`) may behave differently.
- Use `python --version` to check.
- If needed, use **pyenv** (Mac/Linux) or multiple Python installations (Windows) to switch versions.

### 4. Database Connection Errors
If you get a "fe_sendauth" or "Password authentication failed" error:
- Double-check the password in your connection strings.
- Ensure the PostgreSQL service is running on port 5432.

## Step 3: Run the Services

Open 4 separate terminal windows to run the services simultaneously. (Ensure your virtual environment is active in each).

### 1. Auth Service
```bash
cd auth_service
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Registry Service
```bash
cd vehicle_registry_service
uvicorn main:app --host 0.0.0.0 --port 8001 --reload
```

### 3. ANPR Service
```bash
cd anpr_service
uvicorn main:app --host 0.0.0.0 --port 8002 --reload
```

### 4. Frontend
```bash
cd frontend_service/www
npx http-server -p 8080
```

## Step 4: Access the Application

Open your browser and navigate to:
**`http://localhost:8080`**

### Sample Credentials
| Role | Identifier (NIC/ID/Email) | Password |
| :--- | :--- | :--- |
| **Public User** | `199204503456` | `password123` |
| **Police Officer** | `POLICE001` | `password123` |
| **DMT Admin** | `dmt@gov.lk` | `password123` |

---
*Note: Make sure all backend services are running before attempting to log in.*
