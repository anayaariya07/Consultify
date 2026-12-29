import { useEffect, useState } from "react";
import Settings from "./pages/Settings";
import "./App.css";
import {
  LayoutDashboard,
  Users,
  FileText,
  AlertTriangle,
  BriefcaseBusiness,
  Settings as SettingsIcon,
  LogOut
} from "lucide-react";
const LOGIN_EMAIL = "admin@consultify.com";
const LOGIN_PASSWORD = "admin123";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
  localStorage.getItem("consultifyLoggedIn") === "true"
);
const [loginEmail, setLoginEmail] = useState("");
const [loginPassword, setLoginPassword] = useState("");
const [loginError, setLoginError] = useState("");
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [services, setServices] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [showServiceForm, setShowServiceForm] = useState(false);

  const [editingClient, setEditingClient] = useState(null);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [editingComplaint, setEditingComplaint] = useState(null);
  const [editingService, setEditingService] = useState(null);

  const [loading, setLoading] = useState(true);
  const [complaintsLoading, setComplaintsLoading] = useState(true);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState("dashboard");
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const [clientSearch, setClientSearch] = useState("");
  const [clientStatus, setClientStatus] = useState("All");

  const [formData, setFormData] = useState({
    client_name: "",
    amount: "",
    status: "Pending",
    invoice_date: new Date().toISOString().split("T")[0],
  });
  const handleLogin = (e) => {
  e.preventDefault();

  if (loginEmail === LOGIN_EMAIL && loginPassword === LOGIN_PASSWORD) {
    localStorage.setItem("consultifyLoggedIn", "true");
    setIsLoggedIn(true);
    setLoginError("");
  } else {
    setLoginError("Invalid email or password");
  }
};

const handleLogout = () => {
  localStorage.removeItem("consultifyLoggedIn");
  setIsLoggedIn(false);
  setLoginEmail("");
  setLoginPassword("");
};

  const [clientFormData, setClientFormData] = useState({
    name: "",
    business: "",
    service: "",
    status: "Active",
  });

  const [complaintFormData, setComplaintFormData] = useState({
    client_name: "",
    description: "",
    priority: "Medium",
    status: "Open",
    complaint_date: new Date().toISOString().split("T")[0],
  });

  const [serviceFormData, setServiceFormData] = useState({
    name: "",
    description: "",
    price: "",
    status: "Active",
  });

  // =========================
  // FETCH DATA
  // =========================

  const fetchInvoices = () => {
    setLoading(true);

    fetch("http://127.0.0.1:8001/invoices")
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then((data) => {
        setInvoices(data);
      })
      .catch((error) => {
        console.error("Error fetching invoices:", error);
        setError(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const fetchClients = () => {
    fetch("http://127.0.0.1:8001/clients")
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then((data) => {
        setClients(data);
      })
      .catch((error) => {
        console.error("Error fetching clients:", error);
        setError(error.message);
      });
  };

  const fetchComplaints = () => {
    setComplaintsLoading(true);

    fetch("http://127.0.0.1:8001/complaints")
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then((data) => {
        setComplaints(data);
      })
      .catch((error) => {
        console.error("Error fetching complaints:", error);
        setError(error.message);
      })
      .finally(() => {
        setComplaintsLoading(false);
      });
  };

  const fetchServices = () => {
    fetch("http://127.0.0.1:8001/services")
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then((data) => {
        setServices(data);
      })
      .catch((error) => {
        console.error("Error fetching services:", error);
        setError(error.message);
      });
  };

  useEffect(() => {
    fetchInvoices();
    fetchClients();
    fetchComplaints();
    fetchServices();
  }, []);

  // =========================
  // INVOICE FUNCTIONS
  // =========================

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const url = editingInvoice
      ? `http://127.0.0.1:8001/invoices/${editingInvoice.id}`
      : "http://127.0.0.1:8001/invoices";

    const method = editingInvoice ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_name: formData.client_name,
        amount: Number(formData.amount),
        status: formData.status,
        invoice_date: formData.invoice_date,
      }),
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then((data) => {
        if (editingInvoice) {
          setInvoices((currentInvoices) =>
            currentInvoices.map((invoice) =>
              invoice.id === editingInvoice.id ? data : invoice
            )
          );
        } else {
          setInvoices((currentInvoices) => [...currentInvoices, data]);
        }

        setFormData({
          client_name: "",
          amount: "",
          status: "Pending",
          invoice_date: new Date().toISOString().split("T")[0],
        });

        setEditingInvoice(null);
        setShowForm(false);
      })
      .catch((error) => {
        console.error("Error saving invoice:", error);
        setError(error.message);
      });
  };

  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice);

    setFormData({
      client_name: invoice.client_name || "",
      amount: invoice.amount || "",
      status: invoice.status || "Pending",
      invoice_date:
        invoice.invoice_date ||
        new Date().toISOString().split("T")[0],
    });

    setShowForm(true);
  };

  const handleDeleteInvoice = (invoiceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this invoice?"
    );

    if (!confirmed) return;

    setError("");

    fetch(`http://127.0.0.1:8001/invoices/${invoiceId}`, {
      method: "DELETE",
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then(() => {
        setInvoices((currentInvoices) =>
          currentInvoices.filter((invoice) => invoice.id !== invoiceId)
        );
      })
      .catch((error) => {
        console.error("Error deleting invoice:", error);
        setError(error.message);
      });
  };

  // =========================
  // CLIENT FUNCTIONS
  // =========================

  const handleClientChange = (event) => {
    setClientFormData({
      ...clientFormData,
      [event.target.name]: event.target.value,
    });
  };

  const handleClientSubmit = (event) => {
    event.preventDefault();
    setError("");

    const url = editingClient
      ? `http://127.0.0.1:8001/clients/${editingClient.id}`
      : "http://127.0.0.1:8001/clients";

    const method = editingClient ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(clientFormData),
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then((data) => {
        if (editingClient) {
          setClients((currentClients) =>
            currentClients.map((client) =>
              client.id === editingClient.id ? data : client
            )
          );
        } else {
          setClients((currentClients) => [...currentClients, data]);
        }

        setClientFormData({
          name: "",
          business: "",
          service: "",
          status: "Active",
        });

        setEditingClient(null);
        setShowClientForm(false);
      })
      .catch((error) => {
        console.error("Error saving client:", error);
        setError(error.message);
      });
  };

  const handleEditClient = (client) => {
    setEditingClient(client);

    setClientFormData({
      name: client.name || "",
      business: client.business || "",
      service: client.service || "",
      status: client.status || "Active",
    });

    setShowClientForm(true);
  };

  const handleDeleteClient = (clientId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this client?"
    );

    if (!confirmed) return;

    setError("");

    fetch(`http://127.0.0.1:8001/clients/${clientId}`, {
      method: "DELETE",
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then(() => {
        setClients((currentClients) =>
          currentClients.filter((client) => client.id !== clientId)
        );
      })
      .catch((error) => {
        console.error("Error deleting client:", error);
        setError(error.message);
      });
  };

  // =========================
  // COMPLAINT FUNCTIONS
  // =========================

  const handleComplaintChange = (event) => {
    setComplaintFormData({
      ...complaintFormData,
      [event.target.name]: event.target.value,
    });
  };

  const handleComplaintSubmit = (event) => {
    event.preventDefault();
    setError("");

    const url = editingComplaint
      ? `http://127.0.0.1:8001/complaints/${editingComplaint.id}`
      : "http://127.0.0.1:8001/complaints";

    const method = editingComplaint ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(complaintFormData),
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then((data) => {
        if (editingComplaint) {
          setComplaints((currentComplaints) =>
            currentComplaints.map((complaint) =>
              complaint.id === editingComplaint.id ? data : complaint
            )
          );
        } else {
          setComplaints((currentComplaints) => [
            ...currentComplaints,
            data,
          ]);
        }

        setComplaintFormData({
          client_name: "",
          description: "",
          priority: "Medium",
          status: "Open",
          complaint_date: new Date().toISOString().split("T")[0],
        });

        setEditingComplaint(null);
        setShowComplaintForm(false);
      })
      .catch((error) => {
        console.error("Error saving complaint:", error);
        setError(error.message);
      });
  };

  const handleEditComplaint = (complaint) => {
    setEditingComplaint(complaint);

    setComplaintFormData({
      client_name: complaint.client_name || "",
      description: complaint.description || "",
      priority: complaint.priority || "Medium",
      status: complaint.status || "Open",
      complaint_date:
        complaint.complaint_date ||
        new Date().toISOString().split("T")[0],
    });

    setShowComplaintForm(true);
  };

  const handleDeleteComplaint = (complaintId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this complaint?"
    );

    if (!confirmed) return;

    setError("");

    fetch(`http://127.0.0.1:8001/complaints/${complaintId}`, {
      method: "DELETE",
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then(() => {
        setComplaints((currentComplaints) =>
          currentComplaints.filter(
            (complaint) => complaint.id !== complaintId
          )
        );
      })
      .catch((error) => {
        console.error("Error deleting complaint:", error);
        setError(error.message);
      });
  };

  // =========================
  // SERVICE FUNCTIONS
  // =========================

  const handleServiceChange = (event) => {
    setServiceFormData({
      ...serviceFormData,
      [event.target.name]: event.target.value,
    });
  };

  const handleServiceSubmit = (event) => {
    event.preventDefault();
    setError("");

    const url = editingService
      ? `http://127.0.0.1:8001/services/${editingService.id}`
      : "http://127.0.0.1:8001/services";

    const method = editingService ? "PUT" : "POST";

    fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: serviceFormData.name,
        description: serviceFormData.description,
        price: Number(serviceFormData.price),
        status: serviceFormData.status,
      }),
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then((data) => {
        if (editingService) {
          setServices((currentServices) =>
            currentServices.map((service) =>
              service.id === editingService.id ? data : service
            )
          );
        } else {
          setServices((currentServices) => [
            ...currentServices,
            data,
          ]);
        }

        setServiceFormData({
          name: "",
          description: "",
          price: "",
          status: "Active",
        });

        setEditingService(null);
        setShowServiceForm(false);
      })
      .catch((error) => {
        console.error("Error saving service:", error);
        setError(error.message);
      });
  };

  const handleEditService = (service) => {
    setEditingService(service);

    setServiceFormData({
      name: service.name || "",
      description: service.description || "",
      price: service.price || "",
      status: service.status || "Active",
    });

    setShowServiceForm(true);
  };

  const handleDeleteService = (serviceId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    setError("");

    fetch(`http://127.0.0.1:8001/services/${serviceId}`, {
      method: "DELETE",
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail
              ? JSON.stringify(data.detail)
              : `HTTP error: ${response.status}`
          );
        }

        return data;
      })
      .then(() => {
        setServices((currentServices) =>
          currentServices.filter((service) => service.id !== serviceId)
        );
      })
      .catch((error) => {
        console.error("Error deleting service:", error);
        setError(error.message);
      });
  };

  // =========================
  // DASHBOARD CALCULATIONS
  // =========================

  const totalInvoices = invoices.length;

  const pendingInvoices = invoices.filter(
    (invoice) =>
      invoice.status &&
      invoice.status.toLowerCase() === "pending"
  ).length;

  const paidInvoices = invoices.filter(
    (invoice) =>
      invoice.status &&
      invoice.status.toLowerCase() === "paid"
  ).length;

  const totalRevenue = invoices.reduce(
    (total, invoice) => total + Number(invoice.amount || 0),
    0
  );

  const totalComplaints = complaints.length;

  const openComplaints = complaints.filter(
    (complaint) =>
      complaint.status &&
      complaint.status.toLowerCase() === "open"
  ).length;

  const highPriorityComplaints = complaints.filter(
    (complaint) =>
      complaint.priority &&
      complaint.priority.toLowerCase() === "high"
  ).length;

  const resolvedComplaints = complaints.filter(
    (complaint) =>
      complaint.status &&
      complaint.status.toLowerCase() === "resolved"
  ).length;

  const paidPercentage =
    totalInvoices > 0
      ? Math.round((paidInvoices / totalInvoices) * 100)
      : 0;

  const pendingPercentage =
    totalInvoices > 0
      ? Math.round((pendingInvoices / totalInvoices) * 100)
      : 0;

  const openComplaintPercentage =
    totalComplaints > 0
      ? Math.round((openComplaints / totalComplaints) * 100)
      : 0;

  const resolvedComplaintPercentage =
    totalComplaints > 0
      ? Math.round((resolvedComplaints / totalComplaints) * 100)
      : 0;

  const filteredClients = clients.filter((client) => {
    const search = clientSearch.toLowerCase().trim();

    const name = (client.name || "").toLowerCase();
    const business = (client.business || "").toLowerCase();
    const service = (client.service || "").toLowerCase();
    const status = (client.status || "").toLowerCase();

    const matchesSearch =
      name.includes(search) ||
      business.includes(search) ||
      service.includes(search);

    const matchesStatus =
      clientStatus === "All" ||
      status === clientStatus.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // =========================
  // UI
  // =========================
  if (!isLoggedIn) {
  return (
    <div className="login-container">
      <form onSubmit={handleLogin} className="login-form">
        <h2>Consultify Login</h2>

        <input
          type="email"
          placeholder="Email"
          value={loginEmail}
          onChange={(e) => setLoginEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
          required
        />

        {loginError && <p className="error">{loginError}</p>}

        <button type="submit">Login</button>
      </form>
    </div>
  );
}

  return (
    <div className="app">
  <aside className={`sidebar ${mobileExpanded ? "mobile-expanded" : ""}`}>
        <div
  className="logo"
  onClick={() => {
    if (window.innerWidth <= 768) {
      setMobileExpanded((prev) => !prev);
    }
  }}
>
          <div className="logo-icon">C</div>
          <span>Consultify</span>
        </div>

<nav>
  <div
    className={`nav-item ${activePage === "dashboard" ? "active" : ""}`}
    onClick={() => setActivePage("dashboard")}
  >
    <LayoutDashboard size={19} strokeWidth={1.8} />
    <span>Dashboard</span>
  </div>

  <div
    className={`nav-item ${activePage === "clients" ? "active" : ""}`}
    onClick={() => setActivePage("clients")}
  >
    <Users size={19} strokeWidth={1.8} />
    <span>Clients</span>
  </div>

  <div
    className={`nav-item ${activePage === "invoices" ? "active" : ""}`}
    onClick={() => setActivePage("invoices")}
  >
    <FileText size={19} strokeWidth={1.8} />
    <span>Invoices</span>
  </div>

  <div
    className={`nav-item ${activePage === "complaints" ? "active" : ""}`}
    onClick={() => setActivePage("complaints")}
  >
    <AlertTriangle size={19} strokeWidth={1.8} />
    <span>Complaints</span>
  </div>

  <div
    className={`nav-item ${activePage === "services" ? "active" : ""}`}
    onClick={() => setActivePage("services")}
  >
    <BriefcaseBusiness size={19} strokeWidth={1.8} />
    <span>Services</span>
  </div>

  <div
    className={`nav-item ${activePage === "settings" ? "active" : ""}`}
    onClick={() => setActivePage("settings")}
  >
    <SettingsIcon size={19} strokeWidth={1.8} />
    <span>Settings</span>
  </div>
</nav>
       <button onClick={handleLogout} className="logout-btn">
  <LogOut size={19} strokeWidth={1.8} />
  <span>Logout</span>
</button>
      </aside>

      <main className="main-content">
        {/* ================= DASHBOARD ================= */}

        {activePage === "dashboard" && (
          <>
            <header className="top-header">
              <div>
                <h1>Dashboard</h1>
                <p>Overview of your consultancy business.</p>
              </div>

              <button
                className="add-button"
                onClick={() => {
                  setEditingInvoice(null);
                  setFormData({
                    client_name: "",
                    amount: "",
                    status: "Pending",
                    invoice_date: new Date()
                      .toISOString()
                      .split("T")[0],
                  });
                  setShowForm(true);
                }}
              >
                + Add Invoice
              </button>
            </header>

            {error && <div className="error-box">Error: {error}</div>}

            <section className="cards">
              <div className="card">
                <div className="card-top">
                  <span>Total Invoices</span>
                  <div className="card-icon">▤</div>
                </div>
                <h2>{totalInvoices}</h2>
                <p className="card-description">All invoices</p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Pending</span>
                  <div className="card-icon">◷</div>
                </div>
                <h2>{pendingInvoices}</h2>
                <p className="card-description">Awaiting payment</p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Paid Invoices</span>
                  <div className="card-icon">✓</div>
                </div>
                <h2>{paidInvoices}</h2>
                <p className="card-description">Successfully paid</p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Total Revenue</span>
                  <div className="card-icon">₹</div>
                </div>
                <h2>
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </h2>
                <p className="card-description">Invoice revenue</p>
              </div>
            </section>

            <section className="overview-grid">
              <div className="overview-card">
                <div className="section-header">
                  <div>
                    <h2>Invoice Overview</h2>
                    <p>Payment status of invoices.</p>
                  </div>
                </div>

                <div className="progress-item">
                  <div className="progress-label">
                    <span>Paid</span>
                    <span>{paidPercentage}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill paid-fill"
                      style={{ width: `${paidPercentage}%` }}
                    ></div>
                  </div>
                </div>

                <div className="progress-item">
                  <div className="progress-label">
                    <span>Pending</span>
                    <span>{pendingPercentage}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill pending-fill"
                      style={{ width: `${pendingPercentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="overview-card">
                <div className="section-header">
                  <div>
                    <h2>Complaints Overview</h2>
                    <p>Current complaint status.</p>
                  </div>
                </div>

                <div className="progress-item">
                  <div className="progress-label">
                    <span>Open</span>
                    <span>{openComplaintPercentage}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill pending-fill"
                      style={{
                        width: `${openComplaintPercentage}%`,
                      }}
                    ></div>
                  </div>
                </div>

                <div className="progress-item">
                  <div className="progress-label">
                    <span>Resolved</span>
                    <span>{resolvedComplaintPercentage}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill paid-fill"
                      style={{
                        width: `${resolvedComplaintPercentage}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </section>

            <section className="table-section">
              <div className="section-header">
                <div>
                  <h2>Recent Invoices</h2>
                  <p>Your latest invoice records.</p>
                </div>
              </div>

              {loading ? (
                <div className="empty">Loading invoices...</div>
              ) : invoices.length > 0 ? (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Client</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>

                    <tbody>
                      {invoices.slice(-5).reverse().map((invoice) => (
                        <tr key={invoice.id}>
                          <td>#{invoice.id}</td>
                          <td>{invoice.client_name}</td>
                          <td>
                            ₹
                            {Number(
                              invoice.amount || 0
                            ).toLocaleString("en-IN")}
                          </td>
                          <td>
                            <span
                              className={`status ${
                                invoice.status?.toLowerCase() === "paid"
                                  ? "paid"
                                  : "pending"
                              }`}
                            >
                              {invoice.status}
                            </span>
                          </td>
                          <td>{invoice.invoice_date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">No invoices found.</div>
              )}
            </section>
          </>
        )}

        {/* ================= CLIENTS ================= */}

        {activePage === "clients" && (
          <>
            <header className="top-header">
              <div>
                <h1>Clients</h1>
                <p>Manage your consultancy clients.</p>
              </div>

              <button
                className="add-button"
                onClick={() => {
                  setEditingClient(null);
                  setClientFormData({
                    name: "",
                    business: "",
                    service: "",
                    status: "Active",
                  });
                  setShowClientForm(true);
                }}
              >
                + Add Client
              </button>
            </header>

            {error && <div className="error-box">Error: {error}</div>}

            <div className="filters">
              <input
                type="text"
                placeholder="Search clients..."
                value={clientSearch}
                onChange={(event) =>
                  setClientSearch(event.target.value)
                }
              />

              <select
                value={clientStatus}
                onChange={(event) =>
                  setClientStatus(event.target.value)
                }
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <section className="cards">
              <div className="card">
                <div className="card-top">
                  <span>Total Clients</span>
                  <div className="card-icon">♙</div>
                </div>
                <h2>{clients.length}</h2>
                <p className="card-description">All clients</p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Total Invoices</span>
                  <div className="card-icon">▤</div>
                </div>
                <h2>{invoices.length}</h2>
                <p className="card-description">All invoices</p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Total Business</span>
                  <div className="card-icon">₹</div>
                </div>
                <h2>
                  ₹{totalRevenue.toLocaleString("en-IN")}
                </h2>
                <p className="card-description">Invoice revenue</p>
              </div>
            </section>

            <section className="table-section">
              <div className="section-header">
                <div>
                  <h2>Client List</h2>
                  <p>All clients currently in your system.</p>
                </div>
              </div>

              {filteredClients.length > 0 ? (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Client</th>
                        <th>Business</th>
                        <th>Service</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredClients.map((client) => (
                        <tr key={client.id}>
                          <td>#{client.id}</td>
                          <td>{client.name}</td>
                          <td>{client.business}</td>
                          <td>{client.service}</td>
                          <td>
                            <span
                              className={`status ${
                                client.status?.toLowerCase() === "active"
                                  ? "paid"
                                  : "pending"
                              }`}
                            >
                              {client.status}
                            </span>
                          </td>
                          <td>
                            <button
                              className="view-button"
                              onClick={() =>
                                handleEditClient(client)
                              }
                            >
                              Edit
                            </button>

                            <button
                              className="view-button"
                              onClick={() =>
                                handleDeleteClient(client.id)
                              }
                              style={{ marginLeft: "8px" }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">No clients found.</div>
              )}
            </section>
          </>
        )}

        {/* ================= INVOICES ================= */}

        {activePage === "invoices" && (
          <>
            <header className="top-header">
              <div>
                <h1>Invoices</h1>
                <p>Manage your client invoices.</p>
              </div>

              <button
                className="add-button"
                onClick={() => {
                  setEditingInvoice(null);
                  setFormData({
                    client_name: "",
                    amount: "",
                    status: "Pending",
                    invoice_date: new Date()
                      .toISOString()
                      .split("T")[0],
                  });
                  setShowForm(true);
                }}
              >
                + Add Invoice
              </button>
            </header>

            {error && <div className="error-box">Error: {error}</div>}

            <section className="table-section">
              <div className="section-header">
                <div>
                  <h2>All Invoices</h2>
                  <p>All invoice records in your system.</p>
                </div>
              </div>

              {loading ? (
                <div className="empty">Loading invoices...</div>
              ) : invoices.length > 0 ? (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Client</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {invoices.map((invoice) => (
                        <tr key={invoice.id}>
                          <td>#{invoice.id}</td>
                          <td>{invoice.client_name}</td>
                          <td>
                            ₹
                            {Number(
                              invoice.amount || 0
                            ).toLocaleString("en-IN")}
                          </td>
                          <td>
                            <span
                              className={`status ${
                                invoice.status?.toLowerCase() === "paid"
                                  ? "paid"
                                  : "pending"
                              }`}
                            >
                              {invoice.status}
                            </span>
                          </td>
                          <td>{invoice.invoice_date}</td>
                          <td>
                            <button
                              className="view-button"
                              onClick={() =>
                                handleEditInvoice(invoice)
                              }
                            >
                              Edit
                            </button>

                            <button
                              className="view-button"
                              onClick={() =>
                                handleDeleteInvoice(invoice.id)
                              }
                              style={{ marginLeft: "8px" }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">No invoices found.</div>
              )}
            </section>
          </>
        )}

        {/* ================= COMPLAINTS ================= */}

        {activePage === "complaints" && (
          <>
            <header className="top-header">
              <div>
                <h1>Complaints</h1>
                <p>Track and manage client complaints.</p>
              </div>

              <button
                className="add-button"
                onClick={() => {
                  setEditingComplaint(null);
                  setComplaintFormData({
                    client_name: "",
                    description: "",
                    priority: "Medium",
                    status: "Open",
                    complaint_date: new Date()
                      .toISOString()
                      .split("T")[0],
                  });
                  setShowComplaintForm(true);
                }}
              >
                + Add Complaint
              </button>
            </header>

            {error && <div className="error-box">Error: {error}</div>}

            <section className="cards">
              <div className="card">
                <div className="card-top">
                  <span>Total Complaints</span>
                  <div className="card-icon">⚠</div>
                </div>
                <h2>{totalComplaints}</h2>
                <p className="card-description">All complaints</p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Open</span>
                  <div className="card-icon">◷</div>
                </div>
                <h2>{openComplaints}</h2>
                <p className="card-description">Open complaints</p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>High Priority</span>
                  <div className="card-icon">!</div>
                </div>
                <h2>{highPriorityComplaints}</h2>
                <p className="card-description">Needs attention</p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Resolved</span>
                  <div className="card-icon">✓</div>
                </div>
                <h2>{resolvedComplaints}</h2>
                <p className="card-description">Resolved complaints</p>
              </div>
            </section>

            <section className="table-section">
              <div className="section-header">
                <div>
                  <h2>Complaint List</h2>
                  <p>All complaints currently in your system.</p>
                </div>
              </div>

              {complaintsLoading ? (
                <div className="empty">Loading complaints...</div>
              ) : complaints.length > 0 ? (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Client</th>
                        <th>Description</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {complaints.map((complaint) => (
                        <tr key={complaint.id}>
                          <td>#{complaint.id}</td>
                          <td>{complaint.client_name}</td>
                          <td>{complaint.description}</td>
                          <td>{complaint.priority}</td>
                          <td>
                            <span
                              className={`status ${
                                complaint.status?.toLowerCase() ===
                                "resolved"
                                  ? "paid"
                                  : "pending"
                              }`}
                            >
                              {complaint.status}
                            </span>
                          </td>
                          <td>{complaint.complaint_date}</td>
                          <td>
                            <button
                              className="view-button"
                              onClick={() =>
                                handleEditComplaint(complaint)
                              }
                            >
                              Edit
                            </button>

                            <button
                              className="view-button"
                              onClick={() =>
                                handleDeleteComplaint(complaint.id)
                              }
                              style={{ marginLeft: "8px" }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">No complaints found.</div>
              )}
            </section>
          </>
        )}

        {/* ================= SERVICES ================= */}

        {activePage === "services" && (
          <>
            <header className="top-header">
              <div>
                <h1>Services</h1>
                <p>View and manage your consultancy services.</p>
              </div>

              <button
                className="add-button"
                onClick={() => {
                  setEditingService(null);
                  setServiceFormData({
                    name: "",
                    description: "",
                    price: "",
                    status: "Active",
                  });
                  setShowServiceForm(true);
                }}
              >
                + Add Service
              </button>
            </header>

            {error && <div className="error-box">Error: {error}</div>}

            <section className="cards">
              <div className="card">
                <div className="card-top">
                  <span>Total Services</span>
                  <div className="card-icon">◆</div>
                </div>
                <h2>{services.length}</h2>
                <p className="card-description">
                  Services in database
                </p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Active Services</span>
                  <div className="card-icon">✓</div>
                </div>

                <h2>
                  {
                    services.filter(
                      (service) =>
                        service.status?.toLowerCase() === "active"
                    ).length
                  }
                </h2>

                <p className="card-description">
                  Currently active
                </p>
              </div>

              <div className="card">
                <div className="card-top">
                  <span>Service Value</span>
                  <div className="card-icon">₹</div>
                </div>

                <h2>
                  ₹
                  {services
                    .reduce(
                      (total, service) =>
                        total + Number(service.price || 0),
                      0
                    )
                    .toLocaleString("en-IN")}
                </h2>

                <p className="card-description">
                  Combined service price
                </p>
              </div>
            </section>

            <section className="table-section">
              <div className="section-header">
                <div>
                  <h2>Service List</h2>
                  <p>
                    All consultancy services currently in your
                    system.
                  </p>
                </div>
              </div>

              {services.length > 0 ? (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Service</th>
                        <th>Description</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {services.map((service) => (
                        <tr key={service.id}>
                          <td>#{service.id}</td>
                          <td>{service.name}</td>
                          <td>{service.description || "-"}</td>
                          <td>
                            ₹
                            {Number(
                              service.price || 0
                            ).toLocaleString("en-IN")}
                          </td>
                          <td>
                            <span
                              className={`status ${
                                service.status?.toLowerCase() ===
                                "active"
                                  ? "paid"
                                  : "pending"
                              }`}
                            >
                              {service.status}
                            </span>
                          </td>
                          <td>
                            <button
                              className="view-button"
                              onClick={() =>
                                handleEditService(service)
                              }
                            >
                              Edit
                            </button>

                            <button
                              className="view-button"
                              onClick={() =>
                                handleDeleteService(service.id)
                              }
                              style={{ marginLeft: "8px" }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty">No services found.</div>
              )}
            </section>
          </>
        )}

        {/* ================= SETTINGS ================= */}
        {activePage === "settings" && <Settings />}

      {/* ================= INVOICE MODAL ================= */}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingInvoice ? "Edit Invoice" : "Add Invoice"}
                </h2>
                <p>
                  {editingInvoice
                    ? "Update invoice details"
                    : "Create a new invoice"}
                </p>
              </div>

              <button
                className="close-button"
                onClick={() => {
                  setShowForm(false);
                  setEditingInvoice(null);
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Client Name</label>

              <input
                type="text"
                name="client_name"
                placeholder="Enter client name"
                value={formData.client_name}
                onChange={handleChange}
                required
              />

              <label>Amount</label>

              <input
                type="number"
                name="amount"
                placeholder="Enter amount"
                value={formData.amount}
                onChange={handleChange}
                min="0"
                required
              />

              <label>Status</label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
              </select>

              <label>Invoice Date</label>

              <input
                type="date"
                name="invoice_date"
                value={formData.invoice_date}
                onChange={handleChange}
                required
              />

              <div className="form-buttons">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingInvoice(null);
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="save-button">
                  {editingInvoice
                    ? "Update Invoice"
                    : "Save Invoice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= CLIENT MODAL ================= */}

      {showClientForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingClient ? "Edit Client" : "Add Client"}
                </h2>
                <p>
                  {editingClient
                    ? "Update client details"
                    : "Add a new consultancy client"}
                </p>
              </div>

              <button
                className="close-button"
                onClick={() => {
                  setShowClientForm(false);
                  setEditingClient(null);
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleClientSubmit}>
              <label>Client Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter client name"
                value={clientFormData.name}
                onChange={handleClientChange}
                required
              />

              <label>Business</label>

              <input
                type="text"
                name="business"
                placeholder="Enter business name"
                value={clientFormData.business}
                onChange={handleClientChange}
                required
              />

              <label>Service</label>

              <input
                type="text"
                name="service"
                placeholder="Enter service"
                value={clientFormData.service}
                onChange={handleClientChange}
                required
              />

              <label>Status</label>

              <select
                name="status"
                value={clientFormData.status}
                onChange={handleClientChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="form-buttons">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowClientForm(false);
                    setEditingClient(null);
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="save-button">
                  {editingClient
                    ? "Update Client"
                    : "Save Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= COMPLAINT MODAL ================= */}

      {showComplaintForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingComplaint
                    ? "Edit Complaint"
                    : "Add Complaint"}
                </h2>

                <p>
                  {editingComplaint
                    ? "Update complaint details"
                    : "Add a new client complaint"}
                </p>
              </div>

              <button
                className="close-button"
                onClick={() => {
                  setShowComplaintForm(false);
                  setEditingComplaint(null);
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleComplaintSubmit}>
              <label>Client Name</label>

              <input
                type="text"
                name="client_name"
                placeholder="Enter client name"
                value={complaintFormData.client_name}
                onChange={handleComplaintChange}
                required
              />

              <label>Description</label>

              <textarea
                name="description"
                placeholder="Describe the complaint"
                value={complaintFormData.description}
                onChange={handleComplaintChange}
                rows="4"
                required
              />

              <label>Priority</label>

              <select
                name="priority"
                value={complaintFormData.priority}
                onChange={handleComplaintChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <label>Status</label>

              <select
                name="status"
                value={complaintFormData.status}
                onChange={handleComplaintChange}
              >
                <option value="Open">Open</option>
                <option value="Resolved">Resolved</option>
              </select>

              <label>Complaint Date</label>

              <input
                type="date"
                name="complaint_date"
                value={complaintFormData.complaint_date}
                onChange={handleComplaintChange}
                required
              />

              <div className="form-buttons">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowComplaintForm(false);
                    setEditingComplaint(null);
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="save-button">
                  {editingComplaint
                    ? "Update Complaint"
                    : "Save Complaint"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= SERVICE MODAL ================= */}

      {showServiceForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2>
                  {editingService ? "Edit Service" : "Add Service"}
                </h2>

                <p>
                  {editingService
                    ? "Update service details"
                    : "Add a new consultancy service"}
                </p>
              </div>

              <button
                className="close-button"
                onClick={() => {
                  setShowServiceForm(false);
                  setEditingService(null);
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleServiceSubmit}>
              <label>Service Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter service name"
                value={serviceFormData.name}
                onChange={handleServiceChange}
                required
              />

              <label>Description</label>

              <textarea
                name="description"
                placeholder="Describe the service"
                value={serviceFormData.description}
                onChange={handleServiceChange}
                rows="4"
              />

              <label>Price</label>

              <input
                type="number"
                name="price"
                placeholder="Enter service price"
                value={serviceFormData.price}
                onChange={handleServiceChange}
                min="0"
                required
              />

              <label>Status</label>

              <select
                name="status"
                value={serviceFormData.status}
                onChange={handleServiceChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <div className="form-buttons">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => {
                    setShowServiceForm(false);
                    setEditingService(null);
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="save-button">
                  {editingService
                    ? "Update Service"
                    : "Save Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </main>
    </div>
  );
}

export default App;
