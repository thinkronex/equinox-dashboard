import API_URL from "../api";
import { useState, useEffect } from "react";
import {
  Building2,
  UserRound,
  LockKeyhole,
  ShieldCheck,
  LogOut,
  Save,
  Dumbbell,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";

function Settings() {
  const [activeTab, setActiveTab] = useState("gym");
  const [saved, setSaved] = useState(false);

  const [gym, setGym] = useState({
    name: "EQUINOX FITNESS",
    email: "",
    phone: "",
    address: "",
  });

  const [account, setAccount] = useState({
    username: "Owner",
    email: "",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    newPassword: false,
    confirm: false,
  });

  const [loadingGym, setLoadingGym] = useState(true);
  const [loadingAccount, setLoadingAccount] = useState(true);

  const [savingGym, setSavingGym] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [gymError, setGymError] = useState("");
  const [accountError, setAccountError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  const togglePasswordVisibility = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // LOAD GYM PROFILE
  useEffect(() => {
    const loadGymSettings = async () => {
      try {
        const token = localStorage.getItem("equinoxToken");

        const response = await fetch(
          `${API_URL}/api/settings`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load gym settings");
        }

        setGym({
          name: data.gymName || "EQUINOX FITNESS",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
        });
      } catch (error) {
        setGymError(error.message);
      } finally {
        setLoadingGym(false);
      }
    };

    loadGymSettings();
  }, []);

  // LOAD OWNER ACCOUNT
  useEffect(() => {
    const loadAccount = async () => {
      try {
        const token = localStorage.getItem("equinoxToken");

        const response = await fetch(
         `${API_URL}/api/account`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load owner account");
        }

        setAccount({
          username: data.username || "Owner",
          email: data.email || "",
        });
      } catch (error) {
        setAccountError(error.message);
      } finally {
        setLoadingAccount(false);
      }
    };

    loadAccount();
  }, []);

  // INPUT HANDLERS
  const handleGymChange = (e) => {
    setGym({ ...gym, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handleAccountChange = (e) => {
    setAccount({ ...account, [e.target.name]: e.target.value });
    setSaved(false);
  };

  const handlePasswordChange = (e) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
    setPasswordError("");
    setPasswordSuccess("");
  };

  // SAVE GYM PROFILE
  const handleGymSave = async (e) => {
    e.preventDefault();

    setSavingGym(true);
    setGymError("");
    setSaved(false);

    try {
      const token = localStorage.getItem("equinoxToken");

      const response = await fetch(
        `${API_URL}/api/settings`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            gymName: gym.name,
            email: gym.email,
            phone: gym.phone,
            address: gym.address,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to save gym settings");
      }

      setGym({
        name: data.settings.gymName || "EQUINOX FITNESS",
        email: data.settings.email || "",
        phone: data.settings.phone || "",
        address: data.settings.address || "",
      });

      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      setGymError(error.message);
    } finally {
      setSavingGym(false);
    }
  };

  // SAVE OWNER ACCOUNT
  const handleAccountSave = async (e) => {
    e.preventDefault();

    setSavingAccount(true);
    setAccountError("");
    setSaved(false);

    try {
      const token = localStorage.getItem("equinoxToken");

      const response = await fetch(
        `${API_URL}/api/account`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(account),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update account");
      }

      setAccount(data.account);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      setAccountError(error.message);
    } finally {
      setSavingAccount(false);
    }
  };

  // CHANGE OWNER PASSWORD
  const handlePasswordSave = async (e) => {
    e.preventDefault();

    setSavingPassword(true);
    setPasswordError("");
    setPasswordSuccess("");

    try {
      const token = localStorage.getItem("equinoxToken");

      const response = await fetch(
        `${API_URL}/api/account/password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            currentPassword: passwords.current,
            newPassword: passwords.newPassword,
            confirmPassword: passwords.confirm,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to change password");
      }

      alert(
  "Password changed successfully! Please log in again with your new password."
);

localStorage.removeItem("equinoxToken");

window.location.replace("/");
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setSavingPassword(false);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to log out?"
    );

    if (!confirmed) return;

    localStorage.removeItem("equinoxToken");
    window.location.href = "/";
  };

  const tabs = [
    { id: "gym", label: "Gym Profile", icon: Building2 },
    { id: "account", label: "Owner Account", icon: UserRound },
    { id: "security", label: "Security", icon: LockKeyhole },
    { id: "system", label: "System", icon: ShieldCheck },
  ];

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="section-label">CONFIGURATION</span>
          <h1>Settings</h1>
          <p>
            Manage your gym information, account and system preferences.
          </p>
        </div>
      </div>

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <div className="settings-sidebar-title">
            GENERAL SETTINGS
          </div>

          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                type="button"
                key={tab.id}
                className={`settings-tab ${
                  activeTab === tab.id ? "active" : ""
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={17} />
                <span>{tab.label}</span>
              </button>
            );
          })}

          <div className="settings-sidebar-divider" />

          <button
            type="button"
            className="settings-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Log Out</span>
          </button>
        </aside>

        <main className="settings-content">
          {saved && (
            <div className="settings-success">
              <CheckCircle2 size={17} />
              Settings saved successfully.
            </div>
          )}

          {/* GYM PROFILE */}
          {activeTab === "gym" && (
            <form onSubmit={handleGymSave}>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <Building2 size={20} />
                </div>
                <div>
                  <h2>Gym Profile</h2>
                  <p>Manage your gym's basic business information.</p>
                </div>
              </div>

              {loadingGym && (
                <p className="settings-note">Loading gym settings...</p>
              )}

              {gymError && (
                <p className="settings-error">{gymError}</p>
              )}

              <div className="settings-form">
                <div className="settings-field full">
                  <label>GYM NAME</label>
                  <input
                    name="name"
                    value={gym.name}
                    onChange={handleGymChange}
                    placeholder="Enter gym name"
                  />
                </div>

                <div className="settings-field">
                  <label>CONTACT EMAIL</label>
                  <input
                    type="email"
                    name="email"
                    value={gym.email}
                    onChange={handleGymChange}
                    placeholder="Enter business email"
                  />
                </div>

                <div className="settings-field">
                  <label>CONTACT NUMBER</label>
                  <input
                    name="phone"
                    value={gym.phone}
                    onChange={handleGymChange}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="settings-field full">
                  <label>GYM ADDRESS</label>
                  <textarea
                    name="address"
                    value={gym.address}
                    onChange={handleGymChange}
                    placeholder="Enter gym address"
                    rows="3"
                  />
                </div>
              </div>

              <div className="settings-actions">
                <button type="submit" disabled={savingGym || loadingGym}>
                  <Save size={16} />
                  {savingGym ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {/* OWNER ACCOUNT */}
          {activeTab === "account" && (
            <form onSubmit={handleAccountSave}>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <UserRound size={20} />
                </div>
                <div>
                  <h2>Owner Account</h2>
                  <p>Manage your owner account information.</p>
                </div>
              </div>

              {loadingAccount && (
                <p className="settings-note">Loading owner account...</p>
              )}

              {accountError && (
                <p className="settings-error">{accountError}</p>
              )}

              <div className="settings-form">
                <div className="settings-field full">
                  <label>USERNAME</label>
                  <input
                    name="username"
                    value={account.username}
                    onChange={handleAccountChange}
                    placeholder="Enter username"
                  />
                </div>

                <div className="settings-field full">
                  <label>EMAIL ADDRESS</label>
                  <input
                    type="email"
                    name="email"
                    value={account.email}
                    onChange={handleAccountChange}
                    placeholder="Enter email address"
                  />
                </div>
              </div>

              <div className="settings-note">
                <ShieldCheck size={17} />
                <span>
                  Your account information is stored in MongoDB.
                  Password changes are managed separately.
                </span>
              </div>

              <div className="settings-actions">
                <button
                  type="submit"
                  disabled={savingAccount || loadingAccount}
                >
                  <Save size={16} />
                  {savingAccount ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}

          {/* SECURITY */}
          {activeTab === "security" && (
            <div>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <LockKeyhole size={20} />
                </div>
                <div>
                  <h2>Security</h2>
                  <p>Update your owner account password securely.</p>
                </div>
              </div>

              <div className="settings-security-card">
                <div>
                  <h3>Change Password</h3>
                  <p>
                    Verify your current password before setting a new one.
                  </p>
                </div>

                {passwordError && (
                  <p className="settings-error">{passwordError}</p>
                )}

                {passwordSuccess && (
                  <div className="settings-success">
                    <CheckCircle2 size={17} />
                    {passwordSuccess}
                  </div>
                )}

                <form onSubmit={handlePasswordSave}>
                  <div className="settings-security-fields">
                    <div className="settings-field full">
                      <label>CURRENT PASSWORD</label>
                      <div className="password-input-wrapper">
                        <input
                          type={showPasswords.current ? "text" : "password"}
                          name="current"
                          value={passwords.current}
                          onChange={handlePasswordChange}
                          placeholder="Enter current password"
                          autoComplete="current-password"
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() =>
                            togglePasswordVisibility("current")
                          }
                          aria-label={
                            showPasswords.current
                              ? "Hide current password"
                              : "Show current password"
                          }
                        >
                          {showPasswords.current ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="settings-field full">
                      <label>NEW PASSWORD</label>
                      <div className="password-input-wrapper">
                        <input
                          type={
                            showPasswords.newPassword ? "text" : "password"
                          }
                          name="newPassword"
                          value={passwords.newPassword}
                          onChange={handlePasswordChange}
                          placeholder="Minimum 8 characters"
                          autoComplete="new-password"
                          minLength={8}
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() =>
                            togglePasswordVisibility("newPassword")
                          }
                          aria-label={
                            showPasswords.newPassword
                              ? "Hide new password"
                              : "Show new password"
                          }
                        >
                          {showPasswords.newPassword ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="settings-field full">
                      <label>CONFIRM NEW PASSWORD</label>
                      <div className="password-input-wrapper">
                        <input
                          type={
                            showPasswords.confirm ? "text" : "password"
                          }
                          name="confirm"
                          value={passwords.confirm}
                          onChange={handlePasswordChange}
                          placeholder="Confirm new password"
                          autoComplete="new-password"
                          minLength={8}
                          required
                        />
                        <button
                          type="button"
                          className="password-toggle"
                          onClick={() =>
                            togglePasswordVisibility("confirm")
                          }
                          aria-label={
                            showPasswords.confirm
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                        >
                          {showPasswords.confirm ? (
                            <EyeOff size={18} />
                          ) : (
                            <Eye size={18} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="settings-actions">
                    <button
                      type="submit"
                      disabled={savingPassword}
                    >
                      <Save size={16} />
                      {savingPassword
                        ? "Updating..."
                        : "Update Password"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* SYSTEM */}
          {activeTab === "system" && (
            <div>
              <div className="settings-section-heading">
                <div className="settings-heading-icon">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2>System Information</h2>
                  <p>Overview of your EQUINOX management dashboard.</p>
                </div>
              </div>

              <div className="settings-system-card">
                <div className="settings-brand">
                  <div className="settings-brand-icon">
                    <Dumbbell size={25} />
                  </div>
                  <div>
                    <h3>EQUINOX</h3>
                    <span>FITNESS MANAGEMENT SYSTEM</span>
                  </div>
                </div>

                <div className="settings-system-row">
                  <span>Application</span>
                  <strong>EQUINOX Dashboard</strong>
                </div>

                <div className="settings-system-row">
                  <span>Version</span>
                  <strong>1.0.0</strong>
                </div>

                <div className="settings-system-row">
                  <span>Environment</span>
                  <strong>Development</strong>
                </div>

                <div className="settings-system-row">
                  <span>Authentication</span>
                  <strong>JWT Protected</strong>
                </div>

                <div className="settings-system-row">
                  <span>Database</span>
                  <strong>MongoDB</strong>
                </div>
              </div>

              <div className="settings-note">
                <ShieldCheck size={17} />
                <span>
                  Keep your login credentials private. Always log out
                  when using a shared computer.
                </span>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Settings;
