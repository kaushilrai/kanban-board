import { useState, useEffect } from "react";
import "./CreateTaskModal.css";

const ACTIVE_STATUSES = ["NEW", "IN_PROGRESS", "UNDER_REVIEW"];
const MAX_ACTIVE_TASKS = 3;
const CreateTaskModal = ({
  isOpen,
  onClose,
  onSubmit,
  projectId,
  projectName,
  projectDeadline,
  projectTasks = [],
  allTasks = [], 
  employees = []
}) => {
  const safeEmployees = Array.isArray(employees) ? employees : [];
  const safeProjectTasks = Array.isArray(projectTasks)
    ? projectTasks
    : [];
  const safeAllTasks = Array.isArray(allTasks) ? allTasks : [];
  const [taskName, setTaskName] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [assignedToUserId, setAssignedToUserId] = useState("");

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showTasksDropdown, setShowTasksDropdown] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const maxTaskDeadline = projectDeadline
    ? new Date(
        new Date(projectDeadline).setDate(
          new Date(projectDeadline).getDate() - 1
        )
      )
        .toISOString()
        .split("T")[0]
    : "";

  useEffect(() => {
    if (!isOpen) resetForm();
  }, [isOpen]);

  const resetForm = () => {
    setTaskName("");
    setDescription("");
    setPriority("MEDIUM");
    setDeadline("");
    setAssignedToUserId("");
    setErrors({});
    setSubmitting(false);
    setShowTasksDropdown(false);
  };

  if (!isOpen) return null;

  const getActiveTaskCountForEmployee = (employeeId) => {
    return safeAllTasks.filter(
      (task) =>
        (task.assignedTo || task.assignedToUserId) === employeeId &&
        ACTIVE_STATUSES.includes(task.status)
    ).length;
  };
  /* =========================
     VALIDATION
     ========================= */
  const validate = () => {
    const e = {};

    if (!taskName.trim()) {
      e.taskName = "Task name is required.";
    } else if (taskName.trim().length < 3) {
      e.taskName = "Task name must be at least 3 characters.";
    }

    if (!description.trim()) {
      e.description = "Task description is required.";
    } else if (description.trim().length < 10) {
      e.description =
        "Task description must be at least 10 characters.";
    }

    if (!deadline) {
      e.deadline = "Deadline is required.";
    } else {
      if (new Date(deadline) < new Date(today)) {
        e.deadline = "Deadline cannot be in the past.";
      }
      if (
        projectDeadline &&
        new Date(deadline) >= new Date(projectDeadline)
      ) {
        e.deadline =
          "Task deadline must be before project deadline.";
      }
    }

    if (!assignedToUserId) {
  e.assignedToUserId = "Please select an employee.";
} else {
  const activeCount =
    getActiveTaskCountForEmployee(assignedToUserId);

  if (activeCount >= MAX_ACTIVE_TASKS) {
    e.assignedToUserId =
      "Selected employee already has 3 active tasks.";
  }
}


    setErrors(e);
    return Object.keys(e).length === 0;
  };

  /* =========================
     SUBMIT
     ========================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      await onSubmit({
        taskName: taskName.trim(),
        description: description.trim(),
        priority,
        deadline,
        projectId,
        assignedToUserId
      });
      resetForm();
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card task-modal">
        {/* HEADER */}
        <div className="modal-header">
          <h2>Create Task</h2>

          <div className="existing-tasks-wrapper">
            <div
              className="existing-tasks-trigger"
              onClick={() =>
                setShowTasksDropdown(!showTasksDropdown)
              }
            >
              <span>
                Existing Tasks ({safeProjectTasks.length})
              </span>
              <span className="chevron">▼</span>
            </div>

            {showTasksDropdown && (
              <div className="existing-tasks-dropdown">
                {safeProjectTasks.length === 0 ? (
                  <div className="existing-task-empty">
                    No tasks created yet
                  </div>
                ) : (
                  safeProjectTasks.map((task) => (
                    <div
                      key={task.taskId}
                      className="existing-task-item"
                    >
                      <span className="existing-task-name">
                        {task.taskName}
                      </span>
                     <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="modal-body" noValidate>
          <div className="form-field">
            <label>Project</label>
            <input type="text" value={projectName} disabled />
          </div>

          <div className="form-field">
            <label>Task Name *</label>
            <input
              type="text"
              value={taskName}
              onChange={(e) => {
                setTaskName(e.target.value);
                clearError("taskName");
              }}
            />
            {errors.taskName && (
              <span className="error-text">{errors.taskName}</span>
            )}
          </div>

          <div className="form-field">
            <label>Description *</label>
            <textarea
            placeholder="Enter task description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError("description");
              }}
            />
            {errors.description && (
              <span className="error-text">
                {errors.description}
              </span>
            )}
          </div>

          <div className="form-row three-col">
            <div className="form-field">
              <label>Priority *</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="form-field">
              <label>Deadline *</label>
              <input
                type="date"
                value={deadline}
                min={today}
                max={maxTaskDeadline}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  clearError("deadline");
                }}
              />
              {errors.deadline && (
                <span className="error-text">{errors.deadline}</span>
              )}
            </div>

            <div className="form-field">
            <label>Assign To *</label>
            <select
              value={assignedToUserId}
              onChange={(e) => {
                setAssignedToUserId(e.target.value);
                clearError("assignedToUserId");
              }}
            >
              <option value="">Select employee</option>

              {safeEmployees.map((emp) => {
                const empId =
                  emp.employeeUserId || emp.userId;
                const activeCount =
                  getActiveTaskCountForEmployee(empId);
                const isLimitReached =
                  activeCount >= MAX_ACTIVE_TASKS;

                return (
                  <option
                    key={empId}
                    value={empId}
                    disabled={isLimitReached}
                  >
                    {emp.employeeName ||
                      emp.name ||
                      emp.email}
                    {activeCount > 0 &&
                      ` (${activeCount} task${
                        activeCount > 1 ? "s" : ""
                      }${
                        isLimitReached
                          ? " – limit reached"
                          : ""
                      })`}
                  </option>
                );
              })}
            </select>

              {errors.assignedToUserId && (
                <span className="error-text">
                  {errors.assignedToUserId}
                </span>
              )}
            </div>
          </div>

          <div className="status-row">
            <span className="status-label">Status</span>
            <span className="status-badge">NEW</span>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-outline"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              {submitting ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
