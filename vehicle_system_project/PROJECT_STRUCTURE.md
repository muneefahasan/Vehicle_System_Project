# Project Structure & File Descriptions

This document provides a detailed breakdown of every folder and file within the Vehicle Information System project.

## Root Directory

| File | Description |
| :--- | :--- |
| `data_setup.sql` | The master SQL script containing the database schema (Table definitions) and initial seed data for users and vehicles. |
| `README.md` | The main project documentation providing a high-level overview of the architecture and role-based portals. |
| `SETUP_GUIDE.md` | Step-by-step instructions for installing dependencies, configuring the database, and running the microservices. |
| `DATABASE_GUIDE.md` | Detailed documentation of the database tables, columns, data types, and relationships. |
| `PROJECT_STRUCTURE.md` | (This file) A detailed map of the project's internal files and their specific purposes. |

---

## 1. Auth Service (`auth_service/`)
Handles security, identity, and user management.

-   **`main.py`**: The entry point for the authentication API. Defines endpoints for `/login`, `/users/me` (profile retrieval), and `/users/me` (profile update).
-   **`models.py`**: Contains the SQLAlchemy database model for the `User` table.
-   **`schemas.py`**: Defines Pydantic models used for request validation and response formatting (e.g., `UserUpdate`, `UserResponse`).
-   **`security.py`**: Core security logic including password hashing (Argon2) and JWT token generation/verification.
-   **`database.py`**: Manages the SQLAlchemy engine and session local setup for connecting to PostgreSQL.
-   **`requirements.txt`**: List of Python dependencies required specifically for the Auth Service.

---

## 2. Vehicle Registry Service (`vehicle_registry_service/`)
The core service for vehicle data and licensing.

-   **`main.py`**: Defines API endpoints for vehicle lookups, license renewals, manual vehicle linking, and police scan history logs.
-   **`models.py`**: Defines the `Vehicle`, `UserSavedVehicle`, and `VehicleScanLog` tables in SQLAlchemy.
-   **`schemas.py`**: Pydantic models for vehicle data structures and API responses.
-   **`security.py`**: A utility script to verify JWT tokens provided by the Auth Service to ensure the registry service is accessed by authorized users.
-   **`database.py`**: Database connection configuration (shared with Auth Service).
-   **`requirements.txt`**: Python dependencies for the Registry Service.

---

## 3. ANPR Service (`anpr_service/`)
The Artificial Intelligence component for plate recognition.

-   **`main.py`**: FastAPI app that accepts image uploads, runs them through the YOLO model, and returns the recognized text.
-   **`ocr.py`**: Contains the logic for EasyOCR to extract text characters from the detected plate region.
-   **`num.pt`**: The trained YOLO (You Only Look Once) model file used to detect the location of number plates within an image.
-   **`requirements.txt`**: Dependencies like `ultralytics`, `easyocr`, and `opencv-python`.

---

## 4. Frontend Service (`frontend_service/www/`)
The client-side Single Page Application (SPA).

-   **`index.html`**: The main landing page handling role selection and the initial login interface.
-   **`dashboard.html`**: The unified dashboard template that dynamically renders content based on the user's role.
-   **`app.js`**: The core frontend logic. Handles everything from login processing to rendering the different role-based dashboards (Police, Public, DMT).
-   **`api.js`**: A utility file containing all backend API URLs and fetch wrappers to maintain code cleaness.
-   **`style.css`**: The main design system, containing the layout, colors, and mobile responsiveness media queries.
-   **`auth.css`**: Specific styles for the login and role-selection screens, including animations.
-   **`manifest.json`**: Basic PWA (Progressive Web App) metadata for mobile installation.

---

## Summary of Data Flow
1.  **User Logs In**: `app.js` calls `auth_service/main.py`. A JWT token is returned.
2.  **Dashboard Loads**: `app.js` uses the token to fetch user details and vehicles from `vehicle_registry_service/main.py`.
3.  **Police Scans Plate**: `app.js` sends an image to `anpr_service/main.py`, which returns a plate string. Then `app.js` fetches that plate's details from the Registry Service.
