import API_URL from "../api";
import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Dumbbell,
  Users,
  Award,
  UserCheck,
  Phone,
  Mail,
  BriefcaseBusiness,
} from "lucide-react";

function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    specialization: "",
    experience: 0,
    status: "Active",
  });

  const token = localStorage.getItem("equinoxToken");

  const fetchTrainers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/trainers`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load trainers.");

      setTrainers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const resetForm = () => {
    setFormData({
      fullName: "",
      phone: "",
      email: "",
      specialization: "",
      experience: 0,
      status: "Active",
    });
    setEditingTrainer(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (trainer) => {
    setEditingTrainer(trainer);
    setFormData({
      fullName: trainer.fullName || "",
      phone: trainer.phone || "",
      email: trainer.email || "",
      specialization: trainer.specialization || "",
      experience: trainer.experience || 0,
      status: trainer.status || "Active",
    });
    setShowForm(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = editingTrainer
        ? `${API_URL}/api/trainers/${editingTrainer._id}`
        : `${API_URL}/api/trainers`;

      const response = await fetch(url, {
        method: editingTrainer ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          experience: Number(formData.experience),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to save trainer.");

      if (editingTrainer) {
        setTrainers((prev) =>
          prev.map((trainer) => trainer._id === data._id ? data : trainer)
        );
      } else {
        setTrainers((prev) => [data, ...prev]);
      }

      resetForm();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (trainer) => {
    if (!window.confirm(`Delete ${trainer.fullName}?`)) return;

    setDeleting(trainer._id);
    setError("");

    try {
      const response = await fetch(
       `${API_URL}/api/trainers/${trainer._id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to delete trainer.");

      setTrainers((prev) =>
        prev.filter((item) => item._id !== trainer._id)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  };

  const filteredTrainers = trainers.filter((trainer) =>
    `${trainer.fullName} ${trainer.specialization} ${trainer.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const activeCount = trainers.filter((t) => t.status === "Active").length;
  const inactiveCount = trainers.length - activeCount;

  return (
    <div className="trainers-page">
      <div className="trainers-heading">
        <div>
          <span className="section-label">TEAM MANAGEMENT</span>
          <h1>Trainers</h1>
          <p>Manage your EQUINOX training team and trainer profiles.</p>
        </div>

        <button className="trainer-add-btn" onClick={openAddForm}>
          <Plus size={17} />
          Add Trainer
        </button>
      </div>

      {error && <div className="trainers-error">{error}</div>}

      <div className="trainers-stats">
        <div className="trainer-stat-card">
          <div className="trainer-stat-top">
            <span>TOTAL TRAINERS</span>
            <Users size={19} />
          </div>
          <h2>{trainers.length}</h2>
          <p>Registered team members</p>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-top">
            <span>ACTIVE TRAINERS</span>
            <UserCheck size={19} />
          </div>
          <h2>{activeCount}</h2>
          <p>Currently active</p>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-top">
            <span>INACTIVE TRAINERS</span>
            <Award size={19} />
          </div>
          <h2>{inactiveCount}</h2>
          <p>Currently inactive</p>
        </div>
      </div>

      <section className="trainer-directory">
        <div className="trainer-directory-heading">
          <div>
            <span className="section-label">YOUR TEAM</span>
            <h2>Trainer Directory</h2>
            <p>View and manage your training professionals.</p>
          </div>

          <div className="trainer-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search trainers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="trainer-empty">
            <Dumbbell size={30} />
            <p>Loading trainers...</p>
          </div>
        ) : filteredTrainers.length === 0 ? (
          <div className="trainer-empty">
            <div className="trainer-empty-icon">
              <Dumbbell size={28} />
            </div>
            <h3>{search ? "No matching trainers" : "Your team starts here"}</h3>
            <p>
              {search
                ? "Try searching with a different name or specialization."
                : "Trainer profiles will appear here when you add members to your team."}
            </p>
            {!search && (
              <button onClick={openAddForm}>
                <Plus size={16} />
                Add First Trainer
              </button>
            )}
          </div>
        ) : (
          <div className="trainer-grid">
            {filteredTrainers.map((trainer) => (
              <article className="trainer-card" key={trainer._id}>
                <div className="trainer-card-top">
                  <div className="trainer-avatar-large">
                    {trainer.fullName
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <span className={`trainer-status ${trainer.status === "Active" ? "active" : "inactive"}`}>
                    <span />
                    {trainer.status}
                  </span>
                </div>

                <div className="trainer-card-info">
                  <h3>{trainer.fullName}</h3>
                  <p>{trainer.specialization}</p>
                </div>

                <div className="trainer-card-details">
                  <div>
                    <Phone size={15} />
                    <span>{trainer.phone}</span>
                  </div>
                  <div>
                    <Mail size={15} />
                    <span>{trainer.email || "Not provided"}</span>
                  </div>
                  <div>
                    <BriefcaseBusiness size={15} />
                    <span>{trainer.experience} years experience</span>
                  </div>
                </div>

                <div className="trainer-card-actions">
                  <button onClick={() => openEditForm(trainer)}>
                    <Pencil size={14} />
                    Edit Profile
                  </button>
                  <button
                    className="trainer-delete-action"
                    onClick={() => handleDelete(trainer)}
                    disabled={deleting === trainer._id}
                    aria-label={`Delete ${trainer.fullName}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {showForm && (
        <div className="payment-modal-overlay" onClick={resetForm}>
          <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
            <div className="payment-modal-header">
              <div>
                <span className="section-label">TEAM MANAGEMENT</span>
                <h2>{editingTrainer ? "Edit Trainer" : "Add Trainer"}</h2>
              </div>
              <button onClick={resetForm} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="payment-form-grid">
                <div className="form-group">
                  <label>FULL NAME</label>
                  <input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>PHONE NUMBER</label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="form-group">
                  <label>SPECIALIZATION</label>
                  <input
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    placeholder="e.g. Strength Training"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>EXPERIENCE (YEARS)</label>
                  <input
                    type="number"
                    name="experience"
                    min="0"
                    value={formData.experience}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>STATUS</label>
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

              <div className="payment-form-actions">
                <button type="button" className="cancel-delete-btn" onClick={resetForm}>
                  Cancel
                </button>
                <button type="submit" className="confirm-delete-btn" disabled={saving}>
                  {saving ? "Saving..." : editingTrainer ? "Save Changes" : "Add Trainer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Trainers;
