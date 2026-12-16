
import API_URL from "../api";
import "./Enquiries.css";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Phone,
  Mail,
  CalendarDays,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  UserPlus,
} from "lucide-react";

function Enquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchEnquiries = async () => {
    try {
      setError("");
      const token = localStorage.getItem("equinoxToken");

      const response = await fetch(`${API_URL}/api/enquiries`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load enquiries");
      }

      setEnquiries(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("equinoxToken");

      const response = await fetch(
        `${API_URL}/api/enquiries/${id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status");
      }

      setEnquiries((previous) =>
        previous.map((item) => item._id === id ? data : item)
      );
      setSuccess("Enquiry status updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const convertToMember = async (id) => {
    const confirmed = window.confirm(
      "Convert this enquiry into a gym member? The member will have Pending payment status."
    );

    if (!confirmed) return;

    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const token = localStorage.getItem("equinoxToken");

      const response = await fetch(
        `${API_URL}/api/enquiries/${id}/convert`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to convert enquiry");
      }

      setEnquiries((previous) =>
        previous.map((item) =>
          item._id === id ? data.enquiry : item
        )
      );

      setSuccess(
        `${data.member.fullName} has been successfully added as a member.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const newCount = enquiries.filter(
    (item) => item.status === "New"
  ).length;

  const convertedCount = enquiries.filter(
    (item) => item.status === "Converted"
  ).length;

  const rejectedCount = enquiries.filter(
    (item) => item.status === "Rejected"
  ).length;

  const statusClass = (status) => {
    const classes = {
      New: "status-new",
      Contacted: "status-contacted",
      Converted: "status-converted",
      Rejected: "status-rejected",
    };

    return classes[status] || "status-new";
  };

  return (
    <motion.div
      className="enquiries-page"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="enquiries-header">
        <div>
          <span className="dashboard-eyebrow">
            EQUINOX FITNESS / MANAGEMENT
          </span>

          <h1>
            ENQUIRIES<span>.</span>
          </h1>

          <p>Manage and track your membership enquiries.</p>
        </div>

        <button
          className="enquiries-refresh"
          onClick={fetchEnquiries}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="enquiries-stats">
        <div className="enquiry-stat">
          <span><MessageSquare size={15} /> TOTAL ENQUIRIES</span>
          <h2>{enquiries.length}</h2>
        </div>

        <div className="enquiry-stat">
          <span><Clock size={15} /> NEW</span>
          <h2>{newCount}</h2>
        </div>

        <div className="enquiry-stat">
          <span><CheckCircle2 size={15} /> CONVERTED</span>
          <h2>{convertedCount}</h2>
        </div>

        <div className="enquiry-stat">
          <span><XCircle size={15} /> REJECTED</span>
          <h2>{rejectedCount}</h2>
        </div>
      </div>

      <div className="recent-members-header">
        <h2>ALL ENQUIRIES</h2>
        <span>{enquiries.length} RECORDS</span>
      </div>

      {success && (
        <div className="enquiries-success">
          <CheckCircle2 size={16} />
          {success}
        </div>
      )}

      {loading ? (
        <div className="enquiries-loading">
          Loading enquiries...
        </div>
      ) : error && enquiries.length === 0 ? (
        <div className="enquiries-error">{error}</div>
      ) : enquiries.length === 0 ? (
        <div className="enquiries-empty">
          <MessageSquare size={30} />
          <p>No membership enquiries yet.</p>
        </div>
      ) : (
        <div className="enquiries-list">
          {enquiries.map((enquiry) => (
            <motion.div
              className="enquiry-card"
              key={enquiry._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="enquiry-person">
                <h3>{enquiry.fullName}</h3>

                <div className="enquiry-detail">
                  <Phone size={14} />
                  {enquiry.phone}
                </div>

                {enquiry.email && (
                  <div className="enquiry-detail">
                    <Mail size={14} />
                    {enquiry.email}
                  </div>
                )}
              </div>

              <div>
                <span className="enquiry-plan">
                  {enquiry.membershipPlan}
                </span>

                {enquiry.message && (
                  <div className="enquiry-message">
                    {enquiry.message}
                  </div>
                )}
              </div>

              <div>
                <div className="enquiry-date">
                  <CalendarDays size={14} />
                  {new Date(enquiry.createdAt).toLocaleDateString("en-IN")}
                </div>

                <div style={{ marginTop: "12px" }}>
                  <span className={`enquiry-status ${statusClass(enquiry.status)}`}>
                    {enquiry.status}
                  </span>
                </div>
              </div>

              <div className="enquiry-actions">
                {enquiry.status === "Converted" ? (
                  <span className="enquiry-converted-label">
                    <CheckCircle2 size={15} />
                    Member added
                  </span>
                ) : (
                  <>
                    <select
                      className="enquiry-status-select"
                      value={enquiry.status}
                      disabled={updatingId === enquiry._id}
                      onChange={(e) =>
                        updateStatus(enquiry._id, e.target.value)
                      }
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Rejected">Rejected</option>
                    </select>

                    <button
                      className="enquiry-convert-button"
                      onClick={() => convertToMember(enquiry._id)}
                      disabled={updatingId === enquiry._id}
                    >
                      <UserPlus size={15} />
                      {updatingId === enquiry._id
                        ? "Processing..."
                        : "Convert to Member"}
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {error && enquiries.length > 0 && (
        <div className="enquiries-error">{error}</div>
      )}
    </motion.div>
  );
}

export default Enquiries;
