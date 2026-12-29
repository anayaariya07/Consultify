from pydantic import BaseModel
from datetime import datetime, date


# ---------------- CLIENT ----------------

class ClientCreate(BaseModel):
    name: str
    business: str
    service: str
    status: str = "Active"


class ClientResponse(BaseModel):
    id: int
    name: str
    business: str
    service: str
    status: str
    created_at: datetime | None = None

    class Config:
        from_attributes = True


# ---------------- INVOICE ----------------

class InvoiceCreate(BaseModel):
    client_name: str
    amount: float
    status: str
    invoice_date: str


class InvoiceResponse(BaseModel):
    id: int
    client_name: str
    amount: float
    status: str
    invoice_date: datetime

    class Config:
        from_attributes = True


# ---------------- COMPLAINT ----------------

class ComplaintCreate(BaseModel):
    client_name: str
    description: str
    priority: str = "Medium"
    status: str = "Open"
    complaint_date: date


class ComplaintResponse(BaseModel):
    id: int
    client_name: str
    description: str
    priority: str
    status: str
    complaint_date: date

    class Config:
        from_attributes = True


# ---------------- SERVICE ----------------

class ServiceCreate(BaseModel):
    name: str
    description: str = ""
    price: float
    status: str = "Active"


class ServiceResponse(BaseModel):
    id: int
    name: str
    description: str | None = None
    price: float
    status: str

    class Config:
        from_attributes = True
        # ---------------- ADMIN ----------------

class AdminUpdate(BaseModel):
    name: str
    email: str


class AdminResponse(BaseModel):
    id: int
    name: str
    email: str

    class Config:
        from_attributes = True
