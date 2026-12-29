from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text

from database import SessionLocal, Base, engine
from models import Client, Invoice, Complaint, Service, Admin
from schemas import (
    ClientCreate,
    ClientResponse,
    InvoiceCreate,
    InvoiceResponse,
       ComplaintCreate,
    ComplaintResponse,
    ServiceCreate,
    ServiceResponse,
    AdminUpdate,
    AdminResponse,
)

app = FastAPI(title="Consultify API")
Base.metadata.create_all(bind=engine)

# =========================
# CORS
# =========================
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# DATABASE
# =========================
def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# =========================
# HOME
# =========================
@app.get("/")
def home():
    return {
        "message": "Consultify API is running"
    }


# =========================
# TEST DATABASE
# =========================
@app.get("/test-db")
def test_database(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))

        return {
            "message": "MySQL connection successful"
        }

    except Exception as e:
        return {
            "message": "MySQL connection failed",
            "error": str(e)
        }


# =========================
# CLIENTS
# =========================
@app.post("/clients", response_model=ClientResponse)
def create_client(
    client: ClientCreate,
    db: Session = Depends(get_db)
):
    new_client = Client(
        name=client.name,
        business=client.business,
        service=client.service,
        status=client.status,
    )

    db.add(new_client)
    db.commit()
    db.refresh(new_client)

    return new_client


@app.get("/clients", response_model=list[ClientResponse])
def get_clients(db: Session = Depends(get_db)):
    return db.query(Client).all()

@app.put("/clients/{client_id}", response_model=ClientResponse)
def update_client(
    client_id: int,
    client: ClientCreate,
    db: Session = Depends(get_db)
):
    existing_client = db.query(Client).filter(Client.id == client_id).first()

    if not existing_client:
        raise HTTPException(status_code=404, detail="Client not found")

    existing_client.name = client.name
    existing_client.business = client.business
    existing_client.service = client.service
    existing_client.status = client.status

    db.commit()
    db.refresh(existing_client)

    return existing_client


@app.delete("/clients/{client_id}")
def delete_client(
    client_id: int,
    db: Session = Depends(get_db)
):
    existing_client = db.query(Client).filter(Client.id == client_id).first()

    if not existing_client:
        raise HTTPException(status_code=404, detail="Client not found")

    db.delete(existing_client)
    db.commit()

@app.delete("/clients/{client_id}")
def delete_client(
    client_id: int,
    db: Session = Depends(get_db)
):
    existing_client = db.query(Client).filter(
        Client.id == client_id
    ).first()

    if not existing_client:
        raise HTTPException(status_code=404, detail="Client not found")

    db.delete(existing_client)
    db.commit()

    return {
        "message": "Client deleted successfully"
    }


@app.patch("/clients/{client_id}/status")
def update_client_status(
    client_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    existing_client = db.query(Client).filter(
        Client.id == client_id
    ).first()

    if not existing_client:
        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )

    existing_client.status = status

    db.commit()
    db.refresh(existing_client)

    return existing_client


# =========================
# INVOICES
# =========================

@app.post("/invoices", response_model=InvoiceResponse)
def create_invoice(
    invoice: InvoiceCreate,
    db: Session = Depends(get_db)
):
    new_invoice = Invoice(
        client_name=invoice.client_name,
        amount=invoice.amount,
        status=invoice.status,
        invoice_date=invoice.invoice_date,
    )

    db.add(new_invoice)
    db.commit()
    db.refresh(new_invoice)

    return new_invoice


@app.get("/invoices", response_model=list[InvoiceResponse])
def get_invoices(db: Session = Depends(get_db)):
    return db.query(Invoice).all()


@app.put("/invoices/{invoice_id}", response_model=InvoiceResponse)
def update_invoice(
    invoice_id: int,
    invoice: InvoiceCreate,
    db: Session = Depends(get_db)
):
    existing_invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id
    ).first()

    if not existing_invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    existing_invoice.client_name = invoice.client_name
    existing_invoice.amount = invoice.amount
    existing_invoice.status = invoice.status
    existing_invoice.invoice_date = invoice.invoice_date

    db.commit()
    db.refresh(existing_invoice)

    return existing_invoice


@app.delete("/invoices/{invoice_id}")
def delete_invoice(
    invoice_id: int,
    db: Session = Depends(get_db)
):
    existing_invoice = db.query(Invoice).filter(
        Invoice.id == invoice_id
    ).first()

    if not existing_invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    db.delete(existing_invoice)
    db.commit()

    return {
        "message": "Invoice deleted successfully"
    }
# =========================
# COMPLAINTS
# =========================
@app.get("/complaints", response_model=list[ComplaintResponse])
def get_complaints(db: Session = Depends(get_db)):
    return db.query(Complaint).all()

@app.put("/complaints/{complaint_id}", response_model=ComplaintResponse)
def update_complaint(
    complaint_id: int,
    complaint: ComplaintCreate,
    db: Session = Depends(get_db)
):
    existing_complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id
    ).first()

    if not existing_complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    existing_complaint.client_name = complaint.client_name
    existing_complaint.description = complaint.description
    existing_complaint.priority = complaint.priority
    existing_complaint.status = complaint.status
    existing_complaint.complaint_date = complaint.complaint_date

    db.commit()
    db.refresh(existing_complaint)

    return existing_complaint


@app.delete("/complaints/{complaint_id}")
def delete_complaint(
    complaint_id: int,
    db: Session = Depends(get_db)
):
    existing_complaint = db.query(Complaint).filter(
        Complaint.id == complaint_id
    ).first()

    if not existing_complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    db.delete(existing_complaint)
    db.commit()

    return {
        "message": "Complaint deleted successfully"
    }

@app.post("/complaints", response_model=ComplaintResponse)
def create_complaint(
    complaint: ComplaintCreate,
    db: Session = Depends(get_db)
):
    new_complaint = Complaint(
        client_name=complaint.client_name,
        description=complaint.description,
        priority=complaint.priority,
        status=complaint.status,
        complaint_date=complaint.complaint_date,
    )

    db.add(new_complaint)
    db.commit()
    db.refresh(new_complaint)

    return new_complaint
# =========================
# SERVICES
# =========================

@app.post("/services", response_model=ServiceResponse)
def create_service(
    service: ServiceCreate,
    db: Session = Depends(get_db)
):
    new_service = Service(
        name=service.name,
        description=service.description,
        price=service.price,
        status=service.status,
    )

    db.add(new_service)
    db.commit()
    db.refresh(new_service)

    return new_service


@app.get("/services", response_model=list[ServiceResponse])
def get_services(db: Session = Depends(get_db)):
    return db.query(Service).all()


@app.put("/services/{service_id}", response_model=ServiceResponse)
def update_service(
    service_id: int,
    service: ServiceCreate,
    db: Session = Depends(get_db)
):
    existing_service = db.query(Service).filter(
        Service.id == service_id
    ).first()

    if not existing_service:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )

    existing_service.name = service.name
    existing_service.description = service.description
    existing_service.price = service.price
    existing_service.status = service.status

    db.commit()
    db.refresh(existing_service)

    return existing_service


@app.delete("/services/{service_id}")
def delete_service(
    service_id: int,
    db: Session = Depends(get_db)
):
    existing_service = db.query(Service).filter(
        Service.id == service_id
    ).first()

    if not existing_service:
        raise HTTPException(
            status_code=404,
            detail="Service not found"
        )

    db.delete(existing_service)
    db.commit()

    return {
        "message": "Service deleted successfully"
    }
# ---------------- ADMIN SETTINGS ----------------

@app.get("/admin", response_model=AdminResponse)
def get_admin(db: Session = Depends(get_db)):
    admin = db.query(Admin).first()

    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")

    return admin


@app.put("/admin", response_model=AdminResponse)
def update_admin(
    admin_data: AdminUpdate,
    db: Session = Depends(get_db)
):
    admin = db.query(Admin).first()

    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")

    admin.name = admin_data.name
    admin.email = admin_data.email

    db.commit()
    db.refresh(admin)

    return admin
