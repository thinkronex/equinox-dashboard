import API_URL from "../api";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  Plus,
  CreditCard,
  IndianRupee,
  CheckCircle,
  Clock,
  X,
  Trash2,
} from "lucide-react";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const token = localStorage.getItem("equinoxToken");

  const [formData, setFormData] = useState({
    member: "",
    amount: "",
    membershipPlan: "Monthly",
    paymentDate: new Date().toISOString().split("T")[0],
    paymentMethod: "UPI",
    status: "Paid",
    transactionId: "",
    notes: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [paymentResponse, memberResponse] = await Promise.all([
        fetch(`${API_URL}/api/payments`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/members`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (!paymentResponse.ok || !memberResponse.ok) {
        throw new Error("Unable to load payment data.");
      }

      const paymentData = await paymentResponse.json();
      const memberData = await memberResponse.json();

      setPayments(paymentData);
      setMembers(memberData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.member ||
      !formData.amount ||
      Number(formData.amount) <= 0
    ) {
      setError("Select a member and enter a valid amount.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await fetch(`${API_URL}/api/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          amount: Number(formData.amount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to record payment.");
      }

      setPayments((previous) => [data.payment, ...previous]);

      setFormData({
        member: "",
        amount: "",
        membershipPlan: "Monthly",
        paymentDate: new Date().toISOString().split("T")[0],
        paymentMethod: "UPI",
        status: "Paid",
        transactionId: "",
        notes: "",
      });

      setShowForm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (payment) => {
    setError("");
    setPaymentToDelete(payment);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!paymentToDelete || deleting) return;

    try {
      setDeleting(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/payments/${paymentToDelete._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete payment.");
      }

      setPayments((previous) =>
        previous.filter(
          (payment) => payment._id !== paymentToDelete._id
        )
      );

      setShowDeleteConfirm(false);
      setPaymentToDelete(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const closeDeletePopup = () => {
    if (deleting) return;

    setShowDeleteConfirm(false);
    setPaymentToDelete(null);
  };

  const totalRevenue = payments
    .filter((payment) => payment.status === "Paid")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const pendingAmount = payments
    .filter((payment) => payment.status === "Pending")
    .reduce(
      (total, payment) => total + Number(payment.amount || 0),
      0
    );

  const filteredPayments = payments.filter((payment) =>
    (payment.memberName || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="payments-page">
      <div className="payments-heading">
        <div>
          <span className="section-label">FINANCIAL OVERVIEW</span>
          <h1>
            PAYMENTS<span>.</span>
          </h1>
          <p>Track membership payments and revenue.</p>
        </div>

        <button
          type="button"
          className="add-payment-btn"
          onClick={() => {
            setError("");
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          RECORD PAYMENT
        </button>
      </div>

      {error && <div className="payments-error">{error}</div>}

      <div className="payment-stats">
        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <IndianRupee size={20} />
          </div>
          <span>TOTAL REVENUE</span>
          <h2>₹{totalRevenue.toLocaleString("en-IN")}</h2>
          <p>Successfully recorded payments</p>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <Clock size={20} />
          </div>
          <span>PENDING AMOUNT</span>
          <h2>₹{pendingAmount.toLocaleString("en-IN")}</h2>
          <p>Payments awaiting collection</p>
        </div>

        <div className="payment-stat-card">
          <div className="payment-stat-icon">
            <CreditCard size={20} />
          </div>
          <span>TOTAL TRANSACTIONS</span>
          <h2>{payments.length}</h2>
          <p>All recorded transactions</p>
        </div>
      </div>

      <div className="payments-list-section">
        <div className="payments-list-header">
          <div>
            <h2>PAYMENT HISTORY</h2>
            <p>All recorded membership transactions</p>
          </div>

          <div className="payment-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search member..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="payments-message">Loading payments...</p>
        ) : payments.length === 0 ? (
          <div className="payments-empty">
            <CreditCard size={35} />
            <h3>No payments recorded yet</h3>
            <p>Record your first payment to see it here.</p>
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="payments-empty">
            <Search size={30} />
            <h3>No matching payments</h3>
            <p>Try searching with another member name.</p>
          </div>
        ) : (
          <div className="payments-table-wrapper">
            <div className="payments-table">
              <div className="payments-table-heading">
                <span>MEMBER</span>
                <span>PLAN</span>
                <span>DATE</span>
                <span>METHOD</span>
                <span>AMOUNT</span>
                <span>STATUS</span>
                <span></span>
              </div>

              {filteredPayments.map((payment) => (
                <div className="payment-row" key={payment._id}>
                  <div className="payment-member">
                    <strong>{payment.memberName}</strong>
                    <small>
                      {payment.transactionId || "No transaction ID"}
                    </small>
                  </div>

                  <span>{payment.membershipPlan}</span>
                  <span>{formatDate(payment.paymentDate)}</span>
                  <span>{payment.paymentMethod}</span>

                  <strong className="payment-amount">
                    ₹{Number(payment.amount).toLocaleString("en-IN")}
                  </strong>

                  <span
                    className={`payment-status ${
                      payment.status === "Paid" ? "paid" : "pending"
                    }`}
                  >
                    {payment.status === "Paid" ? (
                      <CheckCircle size={13} />
                    ) : (
                      <Clock size={13} />
                    )}
                    {payment.status}
                  </span>

                  <button
                    type="button"
                    className="delete-payment-btn"
                    title="Delete payment"
                    onClick={() => handleDelete(payment)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <div className="payment-modal-overlay">
          <div className="payment-modal">
            <div className="payment-modal-header">
              <div>
                <span className="section-label">TRANSACTION DETAILS</span>
                <h2>RECORD PAYMENT</h2>
              </div>

              <button
                type="button"
                className="payment-close-btn"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>SELECT MEMBER *</label>
              <select
                name="member"
                value={formData.member}
                onChange={handleChange}
                required
              >
                <option value="">Choose a member</option>
                {members.map((member) => (
                  <option value={member._id} key={member._id}>
                    {member.fullName} — {member.phone}
                  </option>
                ))}
              </select>

              <label>AMOUNT (₹) *</label>
              <input
                type="number"
                name="amount"
                placeholder="Enter amount"
                min="1"
                value={formData.amount}
                onChange={handleChange}
                required
              />

              <div className="payment-form-grid">
                <div>
                  <label>MEMBERSHIP PLAN</label>
                  <select
                    name="membershipPlan"
                    value={formData.membershipPlan}
                    onChange={handleChange}
                  >
                    <option>Monthly</option>
                    <option>Quarterly</option>
                    <option>Annual</option>
                  </select>
                </div>

                <div>
                  <label>PAYMENT METHOD</label>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                  >
                    <option>UPI</option>
                    <option>Cash</option>
                    <option>Card</option>
                    <option>Bank Transfer</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div className="payment-form-grid">
                <div>
                  <label>PAYMENT DATE</label>
                  <input
                    type="date"
                    name="paymentDate"
                    value={formData.paymentDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div>
                  <label>STATUS</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option>Paid</option>
                    <option>Pending</option>
                  </select>
                </div>
              </div>

              <label>TRANSACTION ID (OPTIONAL)</label>
              <input
                type="text"
                name="transactionId"
                placeholder="Enter transaction reference"
                value={formData.transactionId}
                onChange={handleChange}
              />

              <label>NOTES (OPTIONAL)</label>
              <textarea
                name="notes"
                placeholder="Add payment notes..."
                value={formData.notes}
                onChange={handleChange}
              />

              <button
                className="save-payment-btn"
                type="submit"
                disabled={saving}
              >
                {saving ? "SAVING..." : "SAVE PAYMENT"}
              </button>
            </form>
          </div>
        </div>
      )}

      
{showDeleteConfirm &&
  createPortal(
    <div
      onClick={closeDeletePopup}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999999,
        background: "rgba(0,0,0,0.85)",
        backdropFilter: "blur(7px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        className="payment-modal delete-confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="payment-modal-header">
          <div>
            <span className="section-label">CONFIRM ACTION</span>
            <h2>DELETE PAYMENT?</h2>
          </div>

          <button
            type="button"
            className="payment-close-btn"
            onClick={closeDeletePopup}
            disabled={deleting}
          >
            <X size={20} />
          </button>
        </div>

        <p className="delete-confirm-text">
          Are you sure you want to delete this payment record?
          This action cannot be undone.
        </p>

        <div className="delete-confirm-actions">
          <button
            type="button"
            className="cancel-delete-btn"
            onClick={closeDeletePopup}
            disabled={deleting}
          >
            CANCEL
          </button>

          <button
            type="button"
            className="confirm-delete-btn"
            onClick={confirmDelete}
            disabled={deleting}
          >
            {deleting ? "DELETING..." : "DELETE PAYMENT"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )}

    </div>
  );
}

export default Payments;
