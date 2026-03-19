import {
  getToken,
  getRole,
  clearAuthData,
  decodeToken
} from "../../utils/tokenService";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import "./header.css";
import { getProfileImageUrl } from "../../utils/tokenService";
import defaultProfilePic from "./images/profile-picture-default.jpg";
import EditProfilePicModal from "./EditProfilePicModal";
import { uploadProfileImage } from "../../api/authApi";

const Header = () => {
  const token = getToken();
  const role = getRole();
  const isLoggedIn = !!token;
  const location = useLocation();
  const navigate = useNavigate();

  const [userName, setUserName] = useState("");
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileImage, setProfileImage] = useState(getProfileImageUrl());
  const [imageVersion, setImageVersion] = useState(0);

  useEffect(() => {
    if (token) {
      const decoded = decodeToken(token);
      if (decoded) {
        const name = decoded?.name || "";
        setUserName(name);
      }
    }
  }, [token]);



  const handleProfileUpload = async (file) => {
    try {
      const data = await uploadProfileImage(file);
      setProfileImage(data.profileImageUrl);
      setImageVersion(Date.now());
      localStorage.setItem("profileImageUrl", data.profileImageUrl);
    } catch (err) {
      console.error("Profile image upload failed", err);
      alert("Failed to upload profile image");
    }
  };


  const resolvedProfilePic = profileImage
    ? `${process.env.REACT_APP_AUTH_BASE_URL}${profileImage}?v=${imageVersion}`
    : defaultProfilePic;

  const handleLogout = () => {
    clearAuthData();
    window.location.href = "/login"; //    navigate("/login", { replace: true });
  };

  // ===== ROUTE FLAGS =====
  const isEmployeeArchive = location.pathname === "/employee/archive";

  // const isManagerDashboard =
  //   location.pathname === "/manager/dashboard";
  const isManagerApprovals =
    location.pathname === "/manager/approvals";
  const isManagerSettlements =
    location.pathname === "/manager/settlements";
  const isManagerCompletedProjects =
    location.pathname === "/manager/completed-projects";
  const isManagerAnalytics =
    location.pathname === "/manager/analytics";

  return (
    <header className="global-header">
      {/* LEFT: Brand */}
      <div
        className="header-brand"
        onClick={() => {
          if (!isLoggedIn) {
            navigate("/");
          } else if (role === "ROLE_EMPLOYEE") {
            navigate("/employee/dashboard");
          } else if (role === "ROLE_MANAGER") {
            navigate("/manager/dashboard");
          }
        }}
      >
        <div className="brand-logo">
          <i className="fas fa-columns"></i>
        </div>

        <div className="brand-title">
          <div className="title-main">Kanban Project</div>
          <div className="title-sub">Plan • Track • Deliver</div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="header-user">
        {!isLoggedIn ? (
          <div className="user-actions">
            <button 
              className="user-action-btn login" 
              onClick={() => navigate("/login")}
            >
              <i className="fas fa-sign-in-alt"/>
              <span className="action-label">Login</span>
            </button>

            <button 
              className="user-action-btn register" 
              onClick={() => navigate("/register")}
            >
              <i className="fas fa-user-plus"/>
              <span className="action-label">Register</span>
            </button>
          </div>
        ) : (
          <div className="logged-in-controls">
            {/* ROLE-SPECIFIC BUTTONS */}
            <div className="role-actions">
              {role === "ROLE_EMPLOYEE" && !isEmployeeArchive && (
                <button className="user-action-btn" onClick={() => navigate("/employee/archive")}>
                  <i className="fas fa-archive" aria-hidden="true"></i>
                  <span className="action-label">Archived Tasks</span>
                </button>
              )}
              
              {role === "ROLE_EMPLOYEE" && isEmployeeArchive && (
                <button className="user-action-btn" onClick={() => navigate("/employee/dashboard")}>
                  <i className="fas fa-tasks" aria-hidden="true"></i>
                  <span className="action-label">My Tasks</span>
                </button>
              )}
              
              {/* MANAGER BUTTONS */}
              {role === "ROLE_MANAGER" && !isManagerApprovals && (
                <button
                  className="user-action-btn"
                  onClick={() => navigate("/manager/approvals")}
                >
                  <i className="fas fa-check-circle" />
                  <span className="action-label">Approvals</span>
                </button>
              )}
              
              {role === "ROLE_MANAGER" && !isManagerSettlements && (
                <button
                  className="user-action-btn"
                  onClick={() => navigate("/manager/settlements")}
                >
                  <i className="fas fa-hand-holding-usd" />
                  <span className="action-label">Settlements</span>
                </button>
              )}

              {/* ✅ COMPLETED PROJECTS */}
              {role === "ROLE_MANAGER" && !isManagerCompletedProjects && (
                <button className="user-action-btn" onClick={() => navigate("/manager/completed-projects")}>
                  <i className="fas fa-check-double" aria-hidden="true"></i>
                  <span className="action-label">Completed Projects</span>
                </button>
              )}

              {/* ✅ ANALYTICS */}
              {role === "ROLE_MANAGER" && !isManagerAnalytics && (
                <button className="user-action-btn" onClick={() => navigate("/manager/analytics")}>
                  <i className="fa fa-chart-line" aria-hidden="true"></i>
                  <span className="action-label">Analytics</span>
                </button>
              )}
              
              {/* DASHBOARD FALLBACK */}
              {(isManagerApprovals || isManagerSettlements || isManagerCompletedProjects || isManagerAnalytics) && (
                <button className="user-action-btn" onClick={() => navigate("/manager/dashboard")}>
                  <i className="fas fa-chart-bar" aria-hidden="true"></i>
                  <span className="action-label">Dashboard</span>
                </button>
              )}
            </div>
            
            {/* PROFILE DROPDOWN */}
            <div className="profile-dropdown">
              <div className="profile-info">
                <img
                  src={resolvedProfilePic}
                  alt="Profile"
                  className="user-avatar"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = defaultProfilePic;
                  }}
                />
                
                <div className="user-details">
                  <div className="user-name">{userName}</div>
                  <div className="user-role">
                    {role === "ROLE_MANAGER" ? "Manager" : "Employee"}
                  </div>
                </div>
              </div>
              
              {/* DROPDOWN CONTENT */}
              <div className="profile-dropdown-content">
                <button
                  className="dropdown-item"
                  onClick={() => setShowProfileModal(true)}
                >
                  <i className="fas fa-camera" /> Edit Profile Picture
                </button>
                <button className="dropdown-item logout" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt" aria-hidden="true"></i> Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {showProfileModal && (
        <EditProfilePicModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          currentImage={resolvedProfilePic}
          onSave={handleProfileUpload}
        />
      )}
    </header>
  );
};

export default Header;
