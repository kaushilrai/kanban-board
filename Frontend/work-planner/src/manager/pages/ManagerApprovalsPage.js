import { useEffect, useState } from "react";
import axios from "axios";

import {
  getUnderReviewTasks,
  approveTask
} from "../../api/taskApi";

import { getToken } from "../../utils/tokenService";
import "../styles/managerApprovals.css";

const AUTH_BASE_URL = `${process.env.REACT_APP_AUTH_BASE_URL}/auth`;
const TASK_BASE_URL = `${process.env.REACT_APP_DATA_BASE_URL}/tasks`;

const ManagerApprovalsPage = () => {
  // ================= TASK STATE =================
  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(false);
  const [taskError, setTaskError] = useState("");

  // ================= USER STATE =================
  const [pendingUsers, setPendingUsers] = useState([]);
  const [userLoading, setUserLoading] = useState(false);
  const [userError, setUserError] = useState("");

  const [successMsg, setSuccessMsg] = useState("");

  // ================= REJECT MODAL STATE =================
  const [rejectContext, setRejectContext] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");

  const authHeaders = {
    Authorization: `Bearer ${getToken()}`,
  };

  const safePendingUsers = Array.isArray(pendingUsers) ? pendingUsers : [];
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  // ================= FETCH USERS =================
  const fetchPendingUsers = async () => {
    try {
      setUserLoading(true);
      setUserError("");

      const res = await axios.get(
        `${AUTH_BASE_URL}/pending`,
        { headers: authHeaders }
      );

      const users =
        Array.isArray(res.data) ? res.data :
        Array.isArray(res.data?.data) ? res.data.data :
        Array.isArray(res.data?.users) ? res.data.users : [];

      setPendingUsers(users);
    } catch {
      setUserError("Failed to load pending registrations");
      setPendingUsers([]);
    } finally {
      setUserLoading(false);
    }
  };

  // ================= FETCH TASKS =================
  const fetchUnderReviewTasks = async () => {
    try {
      setTaskLoading(true);
      setTaskError("");

      const data = await getUnderReviewTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch {
      setTaskError("Failed to load tasks for approval");
      setTasks([]);
    } finally {
      setTaskLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
    fetchUnderReviewTasks();
  }, []);

  // ================= APPROVE USER =================
  const handleApproveUser = async (email) => {
    try {
      await axios.put(
        `${AUTH_BASE_URL}/approve/${email}`,
        null,
        { headers: authHeaders }
      );

      setPendingUsers(prev => prev.filter(u => u.email !== email));
      setSuccessMsg("Employee approved successfully");
      setTimeout(() => setSuccessMsg(""), 2000);
    } catch {
      setUserError("Failed to approve employee");
    }
  };

  // ================= APPROVE TASK =================
  const handleApproveTask = async (taskId) => {
    try {
      await approveTask(taskId);
      setTasks(prev => prev.filter(t => t.taskId !== taskId));
      setSuccessMsg("Task approved successfully");
      setTimeout(() => setSuccessMsg(""), 2000);
    } catch {
      setTaskError("Failed to approve task");
    }
  };

  // ================= OPEN REJECT MODAL =================
  const openRejectModal = (type, payload) => {
    setRejectContext({ type, payload });
    setRejectReason("");
    setRejectError("");
  };

  const closeRejectModal = () => {
    setRejectContext(null);
    setRejectReason("");
    setRejectError("");
  };

  // ================= CONFIRM REJECT =================
  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      setRejectError("Rejection reason is required.");
      return;
    }

    try {
      if (rejectContext.type === "USER") {
        await axios.put(
          `${AUTH_BASE_URL}/reject/${rejectContext.payload.email.toLowerCase()}`,
          { reason: rejectReason },
          { headers: authHeaders }
        );

        setPendingUsers(prev =>
          prev.filter(u => u.email !== rejectContext.payload.email)
        );

        setSuccessMsg("Employee rejected with reason");
      }

      if (rejectContext.type === "TASK") {
        await axios.put(
          `${TASK_BASE_URL}/${rejectContext.payload.taskId}/reject`,
          { reason: rejectReason },
          { headers: authHeaders }
        );

        setTasks(prev =>
          prev.filter(t => t.taskId !== rejectContext.payload.taskId)
        );

        setSuccessMsg("Task rejected with reason");
      }

      closeRejectModal();
      setTimeout(() => setSuccessMsg(""), 2000);
    } catch {
      setRejectError("Failed to submit rejection. Try again.");
    }
  };

  return (
    <div className="manager-approvals">
      <div className="page-header">
        <h1>Approvals</h1>
        <p>Approve employee registrations and review submitted tasks</p>
      </div>

      {successMsg && (
        <div className="state-box success"><p>{successMsg}</p></div>
      )}

      {/* ================= USER APPROVAL ================= */}
      <section className="approval-section">
        <h2>Pending Employee Registrations</h2>

        {userLoading && <div className="state-box"><p>Loading...</p></div>}
        {userError && <div className="state-box error"><p>{userError}</p></div>}

        {safePendingUsers.map(user => (
          <div key={user.email} className="approval-card">
            <div className="approval-card-main">
              <div className="approval-title">{user.name}</div>
              <div className="approval-subtext">{user.email}</div>
            </div>

            <div className="approval-actions">
              <button className="btn-primary"
                onClick={() => handleApproveUser(user.email)}>
                Approve
              </button>

              <button className="btn-danger"
                onClick={() => openRejectModal("USER", user)}>
                Reject
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* ================= TASK APPROVAL ================= */}
      <section className="approval-section">
        <h2>Tasks Pending Approval</h2>

        {taskLoading && <div className="state-box"><p>Loading...</p></div>}
        {taskError && <div className="state-box error"><p>{taskError}</p></div>}

        {safeTasks.map(task => (
          <div key={task.taskId} className="approval-card">
            <div className="approval-card-main">
              <div className="approval-title">{task.taskName}</div>
              <div className="approval-subtext">
                Project: {task.projectId} • Assigned to: {task.assignedTo}
              </div>
            </div>

            <div className="approval-actions">
              <button className="btn-primary"
                onClick={() => handleApproveTask(task.taskId)}>
                Approve
              </button>

              <button className="btn-danger"
                onClick={() => openRejectModal("TASK", task)}>
                Reject
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* ================= REJECT MODAL ================= */}
      {rejectContext && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3>Reject {rejectContext.type === "USER" ? "Employee" : "Task"}</h3>

            {rejectError && <p className="error-text">{rejectError}</p>}

            <textarea
              placeholder="Enter reason for rejection"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />

            <div className="modal-actions">
              <button className="btn-secondary" onClick={closeRejectModal}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmReject}>
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerApprovalsPage;
