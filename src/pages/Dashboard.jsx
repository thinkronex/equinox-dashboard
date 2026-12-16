
import API_URL from "../api";
import { motion } from "framer-motion";
import Members from "./Members";
import Payments from "./payments.jsx";
import Trainers from "./Trainers";
import Settings from "./Settings";
import Enquiries from "./Enquiries";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Dumbbell,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  MessageSquare,
} from "lucide-react";

function Dashboard() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [memberFilter, setMemberFilter] = useState("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    expired: 0,
  });

  const [recentMembers, setRecentMembers] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("equinoxToken");

        const response = await fetch(`${API_URL}/api/members`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Unable to fetch members");
        }

        const members = await response.json();

        setRecentMembers(members.slice(0, 5));

        const active = members.filter(
          (member) => new Date(member.expiryDate) >= new Date()
        ).length;

        setStats({
          total: members.length,
          active,
          expired: members.length - active,
        });
      } catch (error) {
        console.error(error);
      }
    };

    fetchStats();
  }, []);

  const changePage = (page) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="dashboard">
      {mobileMenuOpen && (
        <div
          className="mobile-menu-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="dashboard-logo">
          <Dumbbell size={25} />
          <span>
            EQUINOX<span className="red-dot">.</span>
          </span>

          <button
            className="mobile-close-button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={23} />
          </button>
        </div>

        <p className="sidebar-label">MANAGEMENT</p>

        <nav>
          <a
            className={activePage === "Dashboard" ? "active" : ""}
            onClick={() => changePage("Dashboard")}
          >
            <LayoutDashboard size={18} /> Dashboard
          </a>

          <a
            className={activePage === "Members" ? "active" : ""}
            onClick={() => changePage("Members")}
          >
            <Users size={18} /> Members
          </a>

          <a
            className={activePage === "Payments" ? "active" : ""}
            onClick={() => changePage("Payments")}
          >
            <CreditCard size={18} /> Payments
          </a>

          <a
  className={activePage === "Enquiries" ? "active" : ""}
  onClick={() => changePage("Enquiries")}
>
  <MessageSquare size={18} /> Enquiries
</a>

          <a
            className={activePage === "Trainers" ? "active" : ""}
            onClick={() => changePage("Trainers")}
          >
            <Dumbbell size={18} /> Trainers
          </a>

          <a
            className={activePage === "Settings" ? "active" : ""}
            onClick={() => changePage("Settings")}
          >
            <SettingsIcon size={18} /> Settings
          </a>
        </nav>

        <button
          className="logout-button"
          onClick={() => {
            localStorage.removeItem("equinoxToken");
            window.location.replace("/");
          }}
        >
          <LogOut size={18} />
          Log out
        </button>
      </aside>

      <main className="dashboard-main">
        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={24} />
        </button>

        {activePage === "Dashboard" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="dashboard-eyebrow">
              EQUINOX FITNESS / MANAGEMENT
            </span>

            <h1>
              OVERVIEW<span>.</span>
            </h1>

            <p>Welcome to your management dashboard.</p>

            <div className="overview-stats">
              <div className="overview-card">
                <span>TOTAL MEMBERS</span>
                <h2>{stats.total}</h2>
              </div>

              <div className="overview-card">
                <span>ACTIVE MEMBERS</span>
                <h2>{stats.active}</h2>
              </div>

              <div
                className="overview-card clickable-card"
                onClick={() => {
                  setMemberFilter("Expired");
                  changePage("Members");
                }}
              >
                <span>EXPIRED MEMBERSHIPS</span>
                <h2>{stats.expired}</h2>
              </div>
            </div>

            <div className="recent-members">
              <div className="recent-members-header">
                <h2>RECENT MEMBERS</h2>
                <span>LATEST REGISTRATIONS</span>
              </div>

              {recentMembers.length === 0 ? (
                <p className="recent-members-empty">
                  No members registered yet.
                </p>
              ) : (
                <div className="recent-members-list">
                  <div className="recent-members-columns">
                    <span>MEMBER</span>
                    <span>PLAN</span>
                    <span>JOINING DATE</span>
                    <span>EXPIRY DATE</span>
                  </div>

                  {recentMembers.map((member) => (
                    <div className="recent-member-row" key={member._id}>
                      <div>
                        <h3>{member.fullName}</h3>
                        <span>{member.phone}</span>
                      </div>

                      <span>{member.membershipPlan}</span>

                      <span>
                        {new Date(member.joiningDate).toLocaleDateString("en-IN")}
                      </span>

                      <span>
                        {new Date(member.expiryDate).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activePage === "Members" && (
          <Members initialFilter={memberFilter} />
        )}

        {activePage === "Payments" && <Payments />}
        {activePage === "Trainers" && <Trainers />}
        {activePage === "Settings" && <Settings />}
        {activePage === "Enquiries" && <Enquiries />}
      </main>
    </div>
  );
}

export default Dashboard;
