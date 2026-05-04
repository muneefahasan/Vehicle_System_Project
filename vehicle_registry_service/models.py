from sqlalchemy import Column, String, Date, Integer, Boolean, ForeignKey, DateTime
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import UUID
import uuid
from database import Base

# This is the correct Vehicle model
class Vehicle(Base):
    __tablename__ = "vehicles"

    # --- Vehicle Details ---
    vehicle_number = Column(String(20), primary_key=True, index=True)
    vehicle_class = Column(String(100))
    fuel_type = Column(String(50))

    # --- Owner Details ---
    owner_name = Column(String(255))
    owner_address = Column(String(500))
    owner_nic = Column(String(100)) # Moved from User to Vehicle
    district = Column(String(100))  # Moved from User to Vehicle

    # --- Licence Details ---
    licence_number = Column(String(50), unique=True, nullable=False)
    licence_valid_from = Column(Date)
    licence_expiry_date = Column(Date, nullable=False) # Moved from User to Vehicle


# This is the correct User model
# This is the correct User model (Matches auth_service)
class User(Base):
    __tablename__ = "users"

    nic = Column(String, primary_key=True, index=True)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="user")
    full_name = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    address = Column(String, nullable=True)


# New Table: Link Users to their Saved Vehicles
class UserSavedVehicle(Base):
    __tablename__ = "user_saved_vehicles"

    id = Column(Integer, primary_key=True, index=True)
    user_nic = Column(String, ForeignKey("users.nic"), nullable=False)
    vehicle_number = Column(String(20), ForeignKey("vehicles.vehicle_number"), nullable=False)
    
    # Optional: Date added
    # date_added = Column(Date, default=date.today)

    # Relationship (optional, for convenience)
    # user = relationship("User", back_populates="saved_vehicles")
    # vehicle = relationship("Vehicle")

class VehicleScanLog(Base):
    __tablename__ = "vehicle_scan_logs"

    id = Column(Integer, primary_key=True, index=True)
    vehicle_number = Column(String(20), ForeignKey("vehicles.vehicle_number"), nullable=False)
    police_nic = Column(String(100), ForeignKey("users.nic"), nullable=False)
    location = Column(String(200), nullable=True)
    complaint_type = Column(String(100), default="None")
    notes = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
