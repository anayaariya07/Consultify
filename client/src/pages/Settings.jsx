import { useEffect, useState } from "react";

function Settings() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
  });

  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load admin profile from MySQL through FastAPI
  useEffect(() => {
    fetch("http://127.0.0.1:8001/admin")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load admin profile.");
        }
        return response.json();
      })
      .then((data) => {
        setProfile({
          name: data.name,
          email: data.email,
        });
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });

    setSaved(false);
    setError("");
  };

  // Save changes to MySQL
  const handleSave = async (e) => {
    e.preventDefault();

    try {
      setError("");

      const response = await fetch("http://127.0.0.1:8001/admin", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });

      if (!response.ok) {
        throw new Error("Could not save profile.");
      }

      const data = await response.json();

      setProfile({
        name: data.name,
        email: data.email,
      });

      setSaved(true);
    } catch (err) {
      setSaved(false);
      setError(err.message);
    }
  };

  if (loading) {
    return <p>Loading settings...</p>;
  }

  return (
    <div className="settings-page">
      <header
  style={{
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
  }}
>
  <h1>Settings</h1>
  <p>Manage your account and dashboard settings.</p>
</header>
      <form onSubmit={handleSave}>
        <div className="panel">
          <h3>Account Settings</h3>

          <div className="setting-item">
            <label>Admin Name</label>
            <input
              type="text"
              name="name"
              value={profile.name}
              onChange={handleChange}
              placeholder="Enter admin name"
              required
            />
          </div>

          <div className="setting-item">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              placeholder="Enter email"
              required
            />
          </div>

          <div className="settings-actions">
            {saved && (
              <span className="save-message">
                Profile saved successfully!
              </span>
            )}

            {error && (
              <span className="save-message">
                {error}
              </span>
            )}

            <button type="submit" className="save-settings-btn">
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default Settings;
