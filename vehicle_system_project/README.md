# Vehicle Information System (Sri Lanka)

A modern, microservices-based platform for managing vehicle registrations, traffic control, and public records for the Department of Motor Traffic (DMT), Sri Lanka.

## Architecture Overview

The system is built using a **Microservices Architecture** to ensure scalability, modularity, and security.

### Core Services:
1.  **Auth Service (Port 8000)**: Manages user authentication, role-based access control, and user profiles. Uses JWT for secure communication.
2.  **Vehicle Registry Service (Port 8001)**: The core data service managing vehicle registrations, revenue licenses, and ownership records.
3.  **ANPR Service (Port 8002)**: Automatic Number Plate Recognition service using YOLO (ultralytics) and EasyOCR for scanning license plates from images.
4.  **Frontend Service (Port 8080)**: A responsive Single Page Application (SPA) providing specialized dashboards for Public Users, Police Officers, and DMT Admins.

## Technology Stack

-   **Backend**: Python, FastAPI, SQLAlchemy, Pydantic.
-   **Frontend**: Vanilla HTML5, CSS3 (Custom Design System), Modern JavaScript (ES6+).
-   **Database**: PostgreSQL.
-   **AI/ML**: YOLO (Object Detection), EasyOCR (Character Recognition).
-   **Security**: Argon2 (Password Hashing), JWT (Token Authentication).

## Directory Structure

| Folder / File | Description |
| :--- | :--- |
| `auth_service/` | Authentication and user profile management logic. |
| `vehicle_registry_service/` | Vehicle data, licensing, and registry management. |
| `anpr_service/` | AI-powered number plate recognition logic. |
| `frontend_service/www/` | Static files for the web application (HTML, CSS, JS). |
| `data_setup.sql` | The master database schema and initial seed data. |
| `SETUP_GUIDE.md` | Detailed instructions on how to run the project. |
| `DATABASE_GUIDE.md` | Detailed documentation of the database structure. |

## Role-Based Portals

-   **Public User**: Login with NIC. View owned vehicles, check license status, and link vehicles via Revenue License numbers.
-   **Police Officer**: Login with Police ID. Scan number plates via mobile camera or manual search to verify vehicle legality instantly, and maintain a history of scanned vehicles and complaints.
-   **DMT Admin**: Login with Email. Create new users, register new vehicles, and manage system-wide records.

---
© 2026 Vehicle Information System Project
