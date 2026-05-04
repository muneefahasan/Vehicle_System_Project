-- ==========================================
-- MASTER DATABASE SETUP SCRIPT
-- Project: Vehicle Information System
-- ==========================================

-- 1. DATABASE CREATION
-- Note: If running via a tool like pgAdmin, create the 'dmt_users' database manually first.
-- If running via psql, the following commands will work.

-- DROP DATABASE IF EXISTS dmt_users;
-- CREATE DATABASE dmt_users;
-- \c dmt_users

-- 2. SCHEMA INITIALIZATION
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 3. CLEANUP
DROP TABLE IF EXISTS user_saved_vehicles CASCADE;
DROP TABLE IF EXISTS vehicles CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 4. TABLE CREATION

-- Table: users
CREATE TABLE users (
    nic VARCHAR(100) PRIMARY KEY,
    password_hash VARCHAR NOT NULL,
    role VARCHAR(50) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(20),
    address TEXT
);

-- Table: vehicles
CREATE TABLE vehicles (
    vehicle_number VARCHAR(20) PRIMARY KEY,
    licence_number VARCHAR(50) NOT NULL UNIQUE,
    vehicle_class VARCHAR(100),
    fuel_type VARCHAR(50),
    owner_name VARCHAR(255),
    owner_address VARCHAR(500),
    licence_valid_from DATE,
    licence_expiry_date DATE NOT NULL,
    district VARCHAR(100),
    owner_nic VARCHAR(100)
);

-- Table: user_saved_vehicles (Manual Linking)
CREATE TABLE user_saved_vehicles (
    id SERIAL PRIMARY KEY,
    user_nic VARCHAR(100) REFERENCES users(nic),
    vehicle_number VARCHAR(20) REFERENCES vehicles(vehicle_number)
);

-- Table: vehicle_scan_logs (Police Scan History)
CREATE TABLE vehicle_scan_logs (
    id SERIAL PRIMARY KEY,
    vehicle_number VARCHAR(20) REFERENCES vehicles(vehicle_number) ON DELETE CASCADE,
    police_nic VARCHAR(100) REFERENCES users(nic) ON DELETE CASCADE,
    location VARCHAR(200),
    complaint_type VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. SEED DATA

-- 5.1 Insert Users
-- Default password for all: 'password123'
INSERT INTO users (nic, password_hash, role, full_name, phone, address) VALUES
('dmt@gov.lk', '$argon2id$v=19$m=65536,t=3,p=4$/v+/17q3VsrZO4cwRsiZ8w$fZnrQa2tdf7y/QJ0IRaYdXxS/G6xSBsynDGpq4o0bBs', 'dmt', 'DMT Admin System', '011-2345678', 'Department of Motor Traffic, Colombo 05'),
('POLICE001', '$argon2id$v=19$m=65536,t=3,p=4$/v+/17q3VsrZO4cwRsiZ8w$fZnrQa2tdf7y/QJ0IRaYdXxS/G6xSBsynDGpq4o0bBs', 'police', 'Sgt. Bandara', '011-2911911', 'Police HQ, Colombo 01'),
('199204503456', '$argon2id$v=19$m=65536,t=3,p=4$/v+/17q3VsrZO4cwRsiZ8w$fZnrQa2tdf7y/QJ0IRaYdXxS/G6xSBsynDGpq4o0bBs', 'public', 'Senaka Perera', '077-1234567', '12, Galle Road, Colombo 03'),
('200223245463', '$argon2id$v=19$m=65536,t=3,p=4$iVFqTWmtldL6f8/5H2NsrQ$1FWSZQAyEETOACvyNXThm8H4W+E06DopJpTrVK08Gzs', 'public', 'Yasmin Hameed', '071-9876543', '2C, Mosque Lane, Ampara');

-- 5.2 Insert Vehicles
INSERT INTO vehicles (
    vehicle_number, licence_number, vehicle_class, fuel_type,
    owner_name, owner_address, licence_valid_from, licence_expiry_date,
    district, owner_nic
) VALUES
('KMS6479', 'LN-2018-0345', 'Motor Car', 'Petrol', 'Senaka Perera', '12, Galle Road, Colombo 03', '2024-10-01', '2025-09-30', 'Colombo', '199204503456'),
('XYZ8391', 'LN-2020-1109', 'Three-wheeler', 'Petrol', 'Mohamed Farook', 'No. 8, Main St, Negombo', '2024-02-15', '2025-12-26', 'Gampaha', '198912001234'),
('MNP9807', 'LN-2019-0782', 'Motorcycle', 'Petrol', 'N. Thivakaran', '45/2, Kandy Rd, Peradeniya', '2023-07-01', '2024-06-30', 'Kandy', '199507403210'),
('KL6036', 'LN-2022-0056', 'Motor Car', 'Diesel', 'Aisha Mohamed', '6B, Hospital Rd, Vavuniya', '2024-11-01', '2025-11-04', 'Vavuniya', '199252202789'),
('CBN2765', 'LN-2017-2233', 'Goods Vehicle', 'Diesel', 'Ruwan Silva', '22, Market St, Kurunegala', '2025-09-12', '2026-09-11', 'Kurunegala', '198706102345'),
('VHJ2512', 'LN-2021-4410', 'Motor Car', 'Petrol', 'Nirupa Jayasinghe', '3/1, Lake View, Matara', '2025-03-08', '2026-03-07', 'Matara', '199354704112'),
('MND7893', 'LN-2016-3321', 'Motorcycle', 'Petrol', 'S. Kumar', '101, Beach Rd, Jaffna', '2024-11-30', '2025-11-29', 'Jaffna', '198412352678'),
('ALK7772', 'LN-2015-9900', 'Three-wheeler', 'Petrol', 'Abdul Rahman', '14A, Kurunegala Rd, Anuradhapura', '2025-01-25', '2026-01-24', 'Anuradhapura', '197901000987'),
('CPI6352', 'LN-2023-1475', 'Motor Car', 'Hybrid', 'Chathuri Wijesinghe', '88/4, Temple St, Galle', '2025-08-11', '2026-08-10', 'Galle', '199362007654'),
('MLP3256', 'LN-2014-5566', 'Goods Vehicle', 'Diesel', 'Dinesh Fernando', '5, Industrial Ave, Batticaloa', '2025-05-05', '2026-05-04', 'Batticaloa', '198005012300'),
('QUM5546', 'LN-2020-6677', 'Motorcycle', 'Petrol', 'Pradeep Silva', '27, Station Rd, Trincomalee', '2024-12-20', '2025-12-19', 'Trincomalee', '199009912111'),
('WNP2002', 'LN-2022-8801', 'M-Car', 'CNG', 'Yasmin Hameed', '2C, Mosque Lane, Ampara', '2024-12-01', '2026-11-30', 'Ampara', '200223245463');

-- 6. COMPLETION
SELECT 'Database setup complete.' AS status;