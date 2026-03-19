import { NavLink, useNavigate } from "react-router-dom";
import { clearAuthData, getUserId } from "../../utils/tokenService";
import "./ManagerNavbar.css";

const ManagerNavbar = () => {
  const navigate = useNavigate();

  const managerId = getUserId(); // ex: MANAGER_001

  const handleLogout = () => {
    clearAuthData();
    navigate("/login", { replace: true });
  };

  return (
    <nav className="manager-navbar">
      <div className="manager-nav-left">
        <NavLink
          to="/manager/dashboard"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/manager/approvals"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Approvals
        </NavLink>
      </div>

      <div className="manager-nav-right">
        <span className="manager-name">{managerId}</span>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default ManagerNavbar;
