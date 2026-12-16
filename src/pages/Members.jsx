import API_URL from "../api";
import { useState, useEffect } from "react";
import { Search, Plus, Users } from "lucide-react";

// DATE HELPERS
const getLocalToday = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateKey = (date) => {
  if (!date) return "";
  return String(date).slice(0, 10);
};


const getExpiryStatus = (expiryDate) => {
  const expiry = getDateKey(expiryDate);
  const today = getLocalToday();

  if (expiry < today) return "Expired";

  const [year, month, day] = today.split("-").map(Number);
  const sevenDaysLater = new Date(year, month - 1, day + 7);

  const limit =
    `${sevenDaysLater.getFullYear()}-${String(sevenDaysLater.getMonth() + 1).padStart(2, "0")}-${String(sevenDaysLater.getDate()).padStart(2, "0")}`;

  if (expiry <= limit) return "Expiring Soon";

  return "Active";
};

const isMemberExpired = (expiryDate) => {
  return getExpiryStatus(expiryDate) === "Expired";
};


function Members({ initialFilter = "All" }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialFilter);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    gender: "Male",
    membershipPlan: "Monthly",
    joiningDate: getLocalToday(),
    expiryDate: "",
    paymentStatus: "Pending",
  });

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [renewingMember, setRenewingMember] = useState(null);
const [renewalPlan, setRenewalPlan] = useState("Monthly");
const [renewing, setRenewing] = useState(false);
const [renewalError, setRenewalError] = useState("");

  // AUTOMATIC EXPIRY DATE
  useEffect(() => {
    if (editingMember) return;
    if (!formData.joiningDate) return;

    const [year, month, day] = formData.joiningDate
      .split("-")
      .map(Number);

    const months = {
      Monthly: 1,
      Quarterly: 3,
      Annual: 12,
    };

    const targetMonth = month - 1 + months[formData.membershipPlan];

    const expiry = new Date(
      year,
      targetMonth,
      Math.min(
        day,
        new Date(year, targetMonth + 1, 0).getDate()
      )
    );

    const formattedDate =
      `${expiry.getFullYear()}-${String(expiry.getMonth() + 1).padStart(2, "0")}-${String(expiry.getDate()).padStart(2, "0")}`;

    setFormData((previous) => ({
      ...previous,
      expiryDate: formattedDate,
    }));
  }, [formData.joiningDate, formData.membershipPlan, editingMember]);

  // FETCH MEMBERS
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const token = localStorage.getItem("equinoxToken");

        const response = await fetch(
          `${API_URL}/api/members`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load members");
        }

        setMembers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  // EDIT MEMBER
  const handleEditMember = (member) => {
    setEditingMember(member);

    setFormData({
      fullName: member.fullName || "",
      phone: member.phone || "",
      email: member.email || "",
      gender: member.gender || "Male",
      membershipPlan: member.membershipPlan || "Monthly",
      joiningDate: getDateKey(member.joiningDate),
      expiryDate: getDateKey(member.expiryDate),
      paymentStatus: member.paymentStatus || "Pending",
    });

    setFormError("");
    setShowForm(true);
  };

  // ADD OR UPDATE MEMBER
  const handleAddMember = async (e) => {
    e.preventDefault();

    setSaving(true);
    setFormError("");

    try {
      const token = localStorage.getItem("equinoxToken");

      const url = editingMember
        ?`${API_URL}/api/members/${editingMember._id}`
        : `${API_URL}/api/members`;

      const response = await fetch(url, {
        method: editingMember ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save member");
      }

      if (editingMember) {
        setMembers((previous) =>
          previous.map((member) =>
            member._id === editingMember._id ? data : member
          )
        );
      } else {
        setMembers((previous) => [data, ...previous]);
      }

      setShowForm(false);
      setEditingMember(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };


  // RENEW MEMBERSHIP
  const handleRenewMembership = async (e) => {
    e.preventDefault();

    if (!renewingMember) return;

    setRenewing(true);
    setRenewalError("");

    try {
      const token = localStorage.getItem("equinoxToken");

      const response = await fetch(
        `${API_URL}/api/members/${renewingMember._id}/renew`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            membershipPlan: renewalPlan,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to renew membership");
      }

      setMembers((previous) =>
        previous.map((member) =>
          member._id === renewingMember._id
            ? data.member
            : member
        )
      );

      setRenewingMember(null);
      setRenewalPlan("Monthly");
    } catch (err) {
      setRenewalError(err.message);
    } finally {
      setRenewing(false);
    }
  };


  // DELETE MEMBER
  const handleDeleteMember = async () => {
    if (!memberToDelete) return;

    try {
      const token = localStorage.getItem("equinoxToken");

      const response = await fetch(
        `${API_URL}/api/members/${memberToDelete._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete member");
      }

      setMembers((previous) =>
        previous.filter((member) => member._id !== memberToDelete._id)
      );

      setShowDeleteConfirm(false);
      setMemberToDelete(null);
    } catch (err) {
      alert(err.message);
    }
  };

  // FILTER MEMBERS
  
  // FILTER MEMBERS
  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.fullName.toLowerCase().includes(search.toLowerCase()) ||
      member.phone.includes(search);

    const status = getExpiryStatus(member.expiryDate);

    const matchesStatus =
      statusFilter === "All" ||
      statusFilter === status;

    return matchesSearch && matchesStatus;
  });

  const activeCount = members.filter(
    (member) => getExpiryStatus(member.expiryDate) === "Active"
  ).length;

  const expiringSoonCount = members.filter(
    (member) => getExpiryStatus(member.expiryDate) === "Expiring Soon"
  ).length;

  const expiredCount = members.filter(
    (member) => getExpiryStatus(member.expiryDate) === "Expired"
  ).length;

  return (
    <div className="members-page">

      {/* RENEW MEMBERSHIP DIALOG */}
      {renewingMember && (
        <div className="member-form-overlay">
          <div className="member-form-card">
            <div className="member-form-heading">
              <div>
                <span className="dashboard-eyebrow">
                  EQUINOX / MEMBERSHIP
                </span>

                <h2>RENEW MEMBERSHIP<span>.</span></h2>

                <p>
                  Renew membership for{" "}
                  <strong>{renewingMember.fullName}</strong>.
                </p>
              </div>

              <button
                className="close-form-button"
                onClick={() => setRenewingMember(null)}
                disabled={renewing}
              >
                ×
              </button>
            </div>

            <form
              className="member-form"
              onSubmit={handleRenewMembership}
            >
              <label>CURRENT EXPIRY DATE</label>
              <input
                type="date"
                value={getDateKey(renewingMember.expiryDate)}
                readOnly
              />

              <label>NEW MEMBERSHIP PLAN</label>
              <select
                value={renewalPlan}
                onChange={(e) => setRenewalPlan(e.target.value)}
              >
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Annual">Annual</option>
              </select>

              {renewalError && (
                <p className="login-error">{renewalError}</p>
              )}

              <button
                type="submit"
                className="save-member-button"
                disabled={renewing}
              >
                {renewing ? "RENEWING..." : "CONFIRM RENEWAL"}
              </button>
            </form>
          </div>
        </div>
      )}


      {/* DELETE CONFIRMATION */}
      {showDeleteConfirm && memberToDelete && (
        <div className="member-form-overlay">
          <div className="member-form-card delete-confirm-card">
            <span className="dashboard-eyebrow">
              EQUINOX / CONFIRMATION
            </span>

            <h2>REMOVE MEMBER<span>.</span></h2>

            <p>
              Are you sure you want to remove{" "}
              <strong>{memberToDelete.fullName}</strong>?
              This action cannot be undone.
            </p>

            <div className="delete-confirm-actions">
              <button
                className="cancel-delete-button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setMemberToDelete(null);
                }}
              >
                CANCEL
              </button>

              <button
                className="remove-member-button"
                onClick={handleDeleteMember}
              >
                CONFIRM REMOVE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAGE HEADER */}
      <div className="members-top">
        <div>
          <span className="dashboard-eyebrow">
            EQUINOX FITNESS / MANAGEMENT
          </span>
          <h1>MEMBERS<span>.</span></h1>
          <p>Manage your gym members and memberships.</p>
        </div>

        <button
          className="add-member-button"
          onClick={() => {
            setEditingMember(null);

            setFormData({
              fullName: "",
              phone: "",
              email: "",
              gender: "Male",
              membershipPlan: "Monthly",
              joiningDate: getLocalToday(),
              expiryDate: "",
              paymentStatus: "Pending",
            });

            setShowForm(true);
            setFormError("");
          }}
        >
          <Plus size={18} /> ADD MEMBER
        </button>
      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="member-form-overlay">
          <div className="member-form-card">
            <div className="member-form-heading">
              <div>
                <span className="dashboard-eyebrow">
                  EQUINOX / REGISTRATION
                </span>

                <h2>
                  {editingMember ? "EDIT MEMBER" : "NEW MEMBER"}
                  <span>.</span>
                </h2>

                <p>Enter the member's details below.</p>
              </div>

              <button
                className="close-form-button"
                onClick={() => {
                  setShowForm(false);
                  setEditingMember(null);
                }}
              >
                ×
              </button>
            </div>

            <form className="member-form" onSubmit={handleAddMember}>
              <label>FULL NAME</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fullName: e.target.value,
                  })
                }
                required
              />

              <label>PHONE NUMBER</label>
              <input
                type="tel"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    phone: e.target.value,
                  })
                }
                required
              />

              <label>EMAIL ADDRESS</label>
              <input
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value,
                  })
                }
              />

              <label>GENDER</label>
              <select
                value={formData.gender}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    gender: e.target.value,
                  })
                }
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>

              <label>MEMBERSHIP PLAN</label>
              <select
                value={formData.membershipPlan}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    membershipPlan: e.target.value,
                  })
                }
              >
                <option>Monthly</option>
                <option>Quarterly</option>
                <option>Annual</option>
              </select>

              <label>JOINING DATE</label>
              <input
                type="date"
                value={formData.joiningDate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    joiningDate: e.target.value,
                  })
                }
                required
              />

              <label>EXPIRY DATE</label>
              <input
                type="date"
                value={formData.expiryDate}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    expiryDate: e.target.value,
                  })
                }
                readOnly={!editingMember}
              />

              <label>PAYMENT STATUS</label>
              <select
                value={formData.paymentStatus}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    paymentStatus: e.target.value,
                  })
                }
              >
                <option>Paid</option>
                <option>Pending</option>
              </select>

              {formError && (
                <p className="login-error">{formError}</p>
              )}

              <button
                type="submit"
                className="save-member-button"
                disabled={saving}
              >
                {saving
                  ? "SAVING..."
                  : editingMember
                  ? "UPDATE MEMBER"
                  : "SAVE MEMBER"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MEMBER STATISTICS */}
      <div className="members-stats">
        <div className="member-stat">
          <Users size={22} />
          <span>TOTAL MEMBERS</span>
          <h2>{members.length}</h2>
        </div>

        <div className="member-stat">
          <span>ACTIVE MEMBERS</span>
          <h2>{activeCount}</h2>
        </div>

<div className="member-stat">
  <span>EXPIRING SOON</span>
  <h2>{expiringSoonCount}</h2>
</div>

        <div className="member-stat">
          <span>EXPIRED MEMBERSHIPS</span>
          <h2>{expiredCount}</h2>
        </div>
      </div>

      {/* MEMBER LIST */}
      <div className="members-list">
        <div className="members-list-header">
          <h2>
  {statusFilter === "Expired"
    ? "EXPIRED MEMBERS"
    : statusFilter === "Expiring Soon"
    ? "EXPIRING SOON"
    : statusFilter === "Active"
    ? "ACTIVE MEMBERS"
    : "ALL MEMBERS"}
</h2>

          <div className="member-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
  className="member-filter-select"
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
>
  <option value="All">All Members</option>
  <option value="Active">Active Members</option>
  <option value="Expiring Soon">Expiring Soon</option>
  <option value="Expired">Expired Members</option>
</select>
        </div>
      </div>

      {/* MEMBERS TABLE */}
      <div className="members-table">
        {loading && (
          <div className="members-empty">
            Loading members...
          </div>
        )}

        {error && (
          <div className="members-empty">
            <p>{error}</p>
          </div>
        )}

        <div className="members-table-heading">
          <span>MEMBER</span>
          <span>PHONE</span>
          <span>PLAN</span>
          <span>STATUS</span>
          <span>ACTION</span>
          <span></span>
        </div>

        {!loading && !error && members.length === 0 && (
          <div className="members-empty">
            <Users size={32} />
            <h3>No members yet</h3>
            <p>Your registered members will appear here.</p>
          </div>
        )}

        {!loading && !error && filteredMembers.map((member) => {
          const status = getExpiryStatus(member.expiryDate);

          return (
            <div className="member-row" key={member._id}>
              <span>{member.fullName}</span>
              <span>{member.phone}</span>
              <span>{member.membershipPlan}</span>

              <span
  className={`member-status ${
    status === "Expired"
      ? "expired"
      : status === "Expiring Soon"
      ? "expiring-soon"
      : "active"
  }`}
>
  {status.toUpperCase()}
</span>

<button
  className="renew-member-button"
  onClick={() => {
    setRenewingMember(member);
    setRenewalPlan(member.membershipPlan || "Monthly");
    setRenewalError("");
  }}
>
  RENEW
</button>
              <button
                className="edit-member-button"
                onClick={() => handleEditMember(member)}
              >
                EDIT
              </button>

              <button
                className="remove-member-button"
                onClick={() => {
                  setMemberToDelete(member);
                  setShowDeleteConfirm(true);
                }}
              >
                REMOVE
              </button>
            </div>
          );
        })}

        {!loading && !error && filteredMembers.length === 0 && (
          <div className="members-empty">
            <h3>No matching members</h3>
            <p>Try searching with another name or phone number.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Members;
