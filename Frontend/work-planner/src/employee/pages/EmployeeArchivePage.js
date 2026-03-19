import { useEffect, useState } from "react";
import { getMyTasks } from "../../api/taskApi";
import TaskCard from "../components/TaskCard";
import "../styles/employeeDashboard.css";

/* Archive page: shows tasks with status COMPLETED
*/

const EmployeeArchivePage = () => {
  const [archivedTasks, setArchivedTasks] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const allTasks = await getMyTasks();
        if (!Array.isArray(allTasks)) {
          throw new Error("Invalid response format");
        }
        const completed = allTasks.filter((task) => (task.status || "").toUpperCase() === "COMPLETED");
        setArchivedTasks(completed);
      } catch (err) {
        console.error("Failed to fetch archived tasks", err);
        setError("Unable to load archived tasks.");
      }
    };

    fetchTasks();
  }, []);

  return (
    <div className="employee-dashboard">
      <div className="column archive">
        <div className="column-header">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div className="column-title">
              <div className="column-icon">
                <i className="fas fa-archive"aria-hidden />
              </div>
              <div className="column-name">Archived Tasks</div>
            </div>

            <div className="column-stats">
              <div className="column-task-count">{archivedTasks.length}</div>
              <div className="tasks-label">Tasks</div>
            </div>
          </div>
        </div>

        <div className="tasks-container">
          {error ? (
            <div className="error-message">{error}</div>
          ) : archivedTasks.length === 0 ? (
            <div className="empty-column">
              <p>No archived tasks yet</p>
            </div>
          ) : (
            <div className="archive-task-list">
              {archivedTasks.map((task) => (
                <TaskCard
                  key={task.taskId}
                  title={task.taskName}
                  description={task.description}
                  priority={task.priority}
                  dueDate={task.deadline}
                  status={task.status}
                  paymentStatus={task.paymentStatus}
                  paymentAmount={task.paymentAmount} 
                  readOnly
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeArchivePage;
