import { useState, useMemo } from "react";
import {
  createTask,
  getTasksByProject,
  getAllTasks
} from "../../api/taskApi";
import { getApprovedEmployees } from "../../api/authApi";
import { completeProject } from "../../api/projectApi";
import CreateTaskModal from "./CreateTaskModal";

const MAX_PROJECT_TASKS = 5;

const statusColorMap = {
  NEW: "#64748b",
  IN_PROGRESS: "#2563eb",
  UNDER_REVIEW: "#f59e0b",
  COMPLETED: "#16a34a"
};

const ProjectCard = ({ project, onProjectCompleted }) => {
  const {
    projectId,
    projectName,
    priority,
    deadline,
    status
  } = project;

  const isReadOnly = status === "COMPLETED";

  const [tasksVisible, setTasksVisible] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [taskError, setTaskError] = useState("");

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [allTasks, setAllTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  const [infoMessage, setInfoMessage] = useState("");
  const [creatingTask, setCreatingTask] = useState(false);
  const [completingProject, setCompletingProject] = useState(false);

  /* =========================
     DERIVED STATE
     ========================= */
  const allTasksCompleted = useMemo(() => {
    if (tasks.length === 0) return false;
    return tasks.every((t) => t.status === "COMPLETED");
  }, [tasks]);

  /* =========================
     HELPERS
     ========================= */
  const getRemainingDaysText = (deadline) => {
    const today = new Date();
    const due = new Date(deadline);
    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    const diff = Math.ceil(
      (due - today) / (1000 * 60 * 60 * 24)
    );

    if (diff < 0) return `⛔ Overdue by ${Math.abs(diff)} days`;
    if (diff === 0) return `⏱️ Due today`;
    return `⏱️ ${diff} days left`;
  };

  /* =========================
     API
     ========================= */
  const fetchTasks = async () => {
    try {
      setLoadingTasks(true);
      setTaskError("");
      const data = await getTasksByProject(projectId);
      setTasks(Array.isArray(data) ? data : []);
    } catch {
      setTaskError("Unable to load tasks.");
    } finally {
      setLoadingTasks(false);
    }
  };
  const fetchAllTasks = async () => { const data = await getAllTasks(); setAllTasks(Array.isArray(data) ? data : []); };

  const fetchApprovedEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const data = await getApprovedEmployees();
      setEmployees(Array.isArray(data) ? data : []);
    } finally {
      setLoadingEmployees(false);
    }
  };

  /* =========================
     HANDLERS
     ========================= */
  const handleToggleTasks = async () => {
    setInfoMessage("");

    if (!tasksVisible) {
      if (tasks.length === 0) {
        await fetchTasks();
      }
      setTasksVisible(true);
    } else {
      setTasksVisible(false);
    }
  };

  const handleCreateTask = async (payload) => {
    if (isReadOnly || creatingTask) return;

    try {
      setCreatingTask(true);
      setInfoMessage("");

      await createTask(payload);
      await fetchTasks();
    } catch {
      setInfoMessage("Failed to create task.");
    } finally {
      setCreatingTask(false);
      setShowTaskModal(false);
    }
  };

  const handleOpenTaskModal = async () => {
    if (isReadOnly) return;

    setInfoMessage("");

    if (tasks.length >= MAX_PROJECT_TASKS) {
      setInfoMessage(
        "This project already has the maximum of 5 tasks."
      );
      return;
    }

    await Promise.all([ fetchAllTasks(), fetchApprovedEmployees() ]);
    setShowTaskModal(true); 
  };

  const handleMarkProjectCompleted = async () => {
    if (isReadOnly || completingProject) return;

    try {
      setCompletingProject(true);
      setInfoMessage("");

      await completeProject(projectId);

      if (onProjectCompleted) {
        onProjectCompleted(projectId);
      }
    } catch {
      setInfoMessage("Failed to mark project as completed.");
    } finally {
      setCompletingProject(false);
    }
  };

  /* =========================
     RENDER
     ========================= */
  return (
    <div className="manager-project-card">
      <div className="project-header project-header-spaced">
        <div>
          <div className="project-title project-title-lg">
            {projectName}
          </div>
          <div className="project-meta">
            Deadline: {deadline} • {tasks.length} Tasks
          </div>
        </div>

        <div
          className={`priority-badge priority-${priority.toLowerCase()}`}
        >
          {priority}
        </div>
      </div>

      {infoMessage && (
        <div className="project-error">{infoMessage}</div>
      )}

      {tasksVisible && (
        <div className="task-grid task-grid-spaced">
          {loadingTasks && (
            <div className="task-grid-state">
              Loading tasks…
            </div>
          )}

          {taskError && (
            <div className="task-grid-state error">
              {taskError}
            </div>
          )}

          {!loadingTasks && tasks.length === 0 && (
            <div className="task-grid-state">
              No tasks created
            </div>
          )}

          {tasks.map((task) => (
            <div key={task.taskId} className="task-tile">
              <div
                className="task-status-badge"
                style={{
                  borderColor: statusColorMap[task.status],
                  color: statusColorMap[task.status]
                }}
              >
                {task.status}
              </div>

              <div
                className="task-status-strip"
                style={{
                  backgroundColor:
                    statusColorMap[task.status]
                }}
              />

              <div className="task-content">
                <div
                  className="task-title"
                  title={task.taskName}
                >
                  {task.taskName}
                </div>

                {task.description && (
                  <div
                    className="task-desc"
                    title={task.description}
                  >
                    {task.description}
                  </div>
                )}

                <div className="task-meta">
                  <div>👤 {task.assignedTo}</div>
                  <div>📅 {task.deadline}</div>
                </div>

                <div className="task-footer">
                  <span className="task-priority">
                    {task.priority}
                  </span>
                  <span className="task-remaining">
                    {task.status === "COMPLETED"
                      ? ""
                      : getRemainingDaysText(task.deadline)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="project-footer">
        <button className="link-btn" onClick={handleToggleTasks}>
          {tasksVisible ? "▴ Hide Tasks" : "▾ View Tasks"}
        </button>

        {tasksVisible && !isReadOnly && (
          <>
            <button
              className="btn-outline"
              onClick={handleOpenTaskModal}
              disabled={loadingEmployees}
            >
              + Create Task
            </button>

            {status === "IN_PROGRESS" &&
              allTasksCompleted && (
                <button
                  className="btn-outline"
                  disabled={completingProject}
                  onClick={handleMarkProjectCompleted}
                >
                  ✓ Mark as Completed
                </button>
              )}
          </>
        )}
      </div>

      {!isReadOnly && (
        <CreateTaskModal
          isOpen={showTaskModal}
          onClose={() => setShowTaskModal(false)}
          onSubmit={handleCreateTask}
          projectId={projectId}
          projectName={projectName}
          projectTasks={tasks}
          employees={employees}
          allTasks={allTasks}
          projectDeadline={deadline}
          
        />
      )}
    </div>
  );
};

export default ProjectCard;
