
import { Bell, Search, UserCircle, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

function Header() {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("hrmUser") || "{}"
  );

  const handleLogout = () => {
    localStorage.removeItem("hrmUser");
    navigate("/login", { replace: true });
  };

  return (
    <header className="header">
      <div className="header-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search employees..."
        />
      </div>

      <div className="header-profile">
        <button className="notification-button">
          <Bell size={20} />
        </button>

        <div className="profile-info">
          <UserCircle size={32} />
          <div>
            <h4>{user.name || "Admin User"}</h4>
            <span>{user.role || "Administrator"}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "8px 12px",
            cursor: "pointer"
          }}
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
