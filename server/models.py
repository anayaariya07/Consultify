from sqlalchemy import Column, Integer, DECIMAL, String, DateTime, func
from database import Base


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    business = Column(String(100), nullable=False)
    service = Column(String(150), nullable=False)
    status = Column(String(50), nullable=True, default="Active")
    created_at = Column(DateTime, nullable=True, server_default=func.now())
class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, default="Admin")
    email = Column(String(150), unique=True, nullable=False)
class Invoice(Base):
    __tablename__ = "invoices"

    id = Column(Integer, primary_key=True, index=True)
    client_name = Column(String(100), nullable=False)
    amount = Column(DECIMAL(10, 2), nullable=False)
    status = Column(String(50), nullable=False)
    invoice_date = Column(String(20), nullable=False)


class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    client_name = Column(String(100), nullable=False)
    description = Column(String(500), nullable=False)
    priority = Column(String(50), nullable=False, default="Medium")
    status = Column(String(50), nullable=False, default="Open")
    complaint_date = Column(String(20), nullable=False)


class Service(Base):
    __tablename__ = "services"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    description = Column(String(500), nullable=True)
    price = Column(DECIMAL(10, 2), nullable=False)
    status = Column(String(50), nullable=False, default="Active")
