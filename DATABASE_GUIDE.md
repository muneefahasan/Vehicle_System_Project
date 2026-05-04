# Database Structure Guide

The system uses a unified PostgreSQL database named `dmt_users` shared across services.

## Tables Overview

### 1. `users`
Stores user credentials, roles, and personal profile information.
-   **nic** (VARCHAR, PK): Primary identifier (NIC for Public, Police ID for Police, Email for DMT).
-   **password_hash** (VARCHAR): Argon2 hashed password.
-   **role** (VARCHAR): Access level (`public`, `police`, `dmt`).
-   **full_name** (VARCHAR): User's real name.
-   **phone** (VARCHAR): Contact number.
-   **address** (TEXT): Residential address.

### 2. `vehicles`
The main registry of all vehicles in the country.
-   **vehicle_number** (VARCHAR, PK): Number plate (e.g., `KMS-6479`).
-   **licence_number** (VARCHAR, Unique): Revenue License number.
-   **vehicle_class** (VARCHAR): Class of vehicle (e.g., `Motor Car`, `Motor Cycle`).
-   **fuel_type** (VARCHAR): `Petrol`, `Diesel`, `Electric`, etc.
-   **owner_name** (VARCHAR): Name of the registered owner.
-   **owner_address** (VARCHAR): Address of the owner.
-   **owner_nic** (VARCHAR): NIC of the registered owner (links to `users.nic`).
-   **licence_valid_from** (DATE): Start date of current revenue license.
-   **licence_expiry_date** (DATE): Expiry date of revenue license.
-   **district** (VARCHAR): District of registration.

### 3. `saved_vehicles`
Links public users to vehicles they want to track/manage (Manual linking).
-   **user_nic** (VARCHAR, FK): Link to `users.nic`.
-   **vehicle_plate** (VARCHAR, FK): Link to `vehicles.vehicle_number`.
-   **PRIMARY KEY (user_nic, vehicle_plate)**.

### 4. `vehicle_scan_logs`
Stores the history of number plate scans performed by Police officers.
-   **id** (SERIAL, PK): Unique identifier for the scan record.
-   **vehicle_number** (VARCHAR, FK): Link to `vehicles.vehicle_number`.
-   **police_nic** (VARCHAR, FK): Link to `users.nic` (specifically the Police officer's ID).
-   **location** (VARCHAR): The location where the scan occurred.
-   **complaint_type** (VARCHAR): Type of issue, if any (e.g., 'None', 'Speeding').
-   **notes** (TEXT): Any additional notes taken by the officer.
-   **created_at** (TIMESTAMP): Timestamp of the scan.

## Relationships

1.  **Implicit Linking**: Public users are automatically linked to vehicles where `vehicles.owner_nic` matches `users.nic`.
2.  **Explicit Linking**: Users can manually link other vehicles (e.g., family vehicles) via the `saved_vehicles` table using the Revenue License number.

## Initialization
To initialize the database and seed it with sample data:
1. Create a database named `dmt_users`.
2. Execute `data_setup.sql` within that database.
```bash
psql -U postgres -d dmt_users -f data_setup.sql
```
