import { useEffect, useState } from 'react'

function Clients() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [showForm, setShowForm] = useState(false)
  const [clients, setClients] = useState([])
  const [editingClient, setEditingClient] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    business: '',
    service: '',
    status: 'Active',
  })

  const fetchClients = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8001/clients')
      const data = await response.json()
      setClients(data)
    } catch (error) {
      console.error('Error fetching clients:', error)
    }
  }

  useEffect(() => {
    fetchClients()
  }, [])

  const filteredClients = clients.filter((client) => {
    const matchesSearch = client.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All Status' ||
      client.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.name || !formData.business || !formData.service) {
      alert('Please fill all required fields.')
      return
    }

    try {
      const url = editingClient
        ? `http://127.0.0.1:8001/clients/${editingClient.id}`
        : 'http://127.0.0.1:8001/clients'

      const method = editingClient ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error(
          editingClient
            ? 'Failed to update client'
            : 'Failed to add client'
        )
      }

      const savedClient = await response.json()

      if (editingClient) {
        setClients(
          clients.map((client) =>
            client.id === editingClient.id
              ? savedClient
              : client
          )
        )
      } else {
        setClients([...clients, savedClient])
      }

      setFormData({
        name: '',
        business: '',
        service: '',
        status: 'Active',
      })

      setEditingClient(null)
      setShowForm(false)

    } catch (error) {
      console.error('Error saving client:', error)
      alert('Could not save client. Please try again.')
    }
  }

  const handleEdit = (client) => {
    setEditingClient(client)

    setFormData({
      name: client.name,
      business: client.business,
      service: client.service,
      status: client.status,
    })

    setShowForm(true)
  }

  const handleDelete = async (clientId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this client?'
    )

    if (!confirmed) {
      return
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8001/clients/${clientId}`,
        {
          method: 'DELETE',
        }
      )

      if (!response.ok) {
        throw new Error('Failed to delete client')
      }

      setClients(
        clients.filter((client) => client.id !== clientId)
      )

    } catch (error) {
      console.error('Error deleting client:', error)
      alert('Could not delete client. Please try again.')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      business: '',
      service: '',
      status: 'Active',
    })

    setEditingClient(null)
    setShowForm(false)
  }

  return (
    <div className="clients-page">

      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p>Manage and monitor your consultancy clients.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setEditingClient(null)
            setFormData({
              name: '',
              business: '',
              service: '',
              status: 'Active',
            })
            setShowForm(true)
          }}
        >
          + Add Client
        </button>
      </div>

      {showForm && (
        <div className="form-panel">

          <div className="form-header">
            <h3>
              {editingClient ? 'Edit Client' : 'Add New Client'}
            </h3>

            <button
              className="close-button"
              onClick={resetForm}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-grid">

              <div className="form-group">
                <label>Client Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter client name"
                />
              </div>

              <div className="form-group">
                <label>Business Type *</label>
                <input
                  type="text"
                  name="business"
                  value={formData.business}
                  onChange={handleChange}
                  placeholder="e.g. Fashion"
                />
              </div>

              <div className="form-group">
                <label>Service *</label>
                <input
                  type="text"
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  placeholder="e.g. Consulting"
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

            </div>

            <div className="form-actions">

              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
              >
                {editingClient
                  ? 'Update Client'
                  : 'Add Client'}
              </button>

            </div>

          </form>
        </div>
      )}

      <div className="client-toolbar">

        <input
          type="text"
          placeholder="Search clients..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All Status">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

      </div>

      <div className="panel">

        <div className="table-header">
          <h3>All Clients</h3>
          <span>{filteredClients.length} clients</span>
        </div>

        <table>

          <thead>
            <tr>
              <th>Client</th>
              <th>Business Type</th>
              <th>Service</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {filteredClients.map((client) => (
              <tr key={client.id}>

                <td>
                  <strong>{client.name}</strong>
                </td>

                <td>{client.business}</td>

                <td>{client.service}</td>

                <td>
                  <span
                    className={
                      client.status === 'Active'
                        ? 'status active-status'
                        : 'status pending-status'
                    }
                  >
                    {client.status}
                  </span>
                </td>

                <td>
                  <button
                    className="view-button"
                    onClick={() => handleEdit(client)}
                  >
                    Edit
                  </button>

                  <button
                    className="view-button"
                    onClick={() => handleDelete(client.id)}
                    style={{ marginLeft: '8px' }}
                  >
                    Delete
                  </button>
                </td>

              </tr>
            ))}

            {filteredClients.length === 0 && (
              <tr>
                <td colSpan="5" className="no-results">
                  No clients found.
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  )
}

export default Clients
