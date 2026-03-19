import { useEffect, useMemo, useState } from "react";
import { getAllTasks } from "../../api/taskApi";
import { getApprovedEmployees } from "../../api/authApi";
import "../styles/managerInsightsDashboard.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

/* =========================
   CONSTANTS
   ========================= */

const STATUS_COLORS = {
  NEW: "#6366f1",
  IN_PROGRESS: "#22c55e",
  UNDER_REVIEW: "#f59e0b",
  COMPLETED: "#16a34a"
};

/* =========================
   AI – PROJECT INSIGHTS
   ========================= */

const generateProjectInsights = (tasks) => {
  if (!tasks.length) return ["No tasks available for analysis."];

  const insights = [];

  const active = tasks.filter(
    (t) => t.status !== "COMPLETED"
  ).length;

  const completed = tasks.filter(
    (t) => t.status === "COMPLETED"
  ).length;

  if (active / tasks.length > 0.7) {
    insights.push(
      "⚠️ More than 70% of tasks are active. Delivery risk possible."
    );
  }

  if (completed / tasks.length < 0.3) {
    insights.push(
      "📉 Low completion rate. Review blockers or reprioritize work."
    );
  }

  if (!insights.length) {
    insights.push(
      "✅ Task distribution is healthy with steady progress."
    );
  }

  return insights;
};

/* =========================
   AI – EMPLOYEE INSIGHTS
   ========================= */

const generateEmployeeInsights = (tasks) => {
  if (!tasks.length) {
    return ["No tasks assigned to this employee."];
  }

  const active = tasks.filter(
    (t) => t.status !== "COMPLETED"
  ).length;

  const completed = tasks.filter(
    (t) => t.status === "COMPLETED"
  ).length;

  const insights = [];

  if (active >= 3) {
    insights.push(
      "⚠️ Employee has high active workload. Avoid new assignments."
    );
  }

  if (completed / tasks.length < 0.3) {
    insights.push(
      "📉 Low completion ratio. Possible blockers."
    );
  }

  if (!insights.length) {
    insights.push(
      "✅ Workload and completion rate look healthy."
    );
  }

  return insights;
};

/* =========================
   COMPONENT
   ========================= */

const ManagerInsightsDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("PROJECT");

  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [selectedEmployee, setSelectedEmployee] =
    useState("");

  /* =========================
     FETCH DATA
     ========================= */

  useEffect(() => {
    const fetchData = async () => {
      try {
        const allTasks = await getAllTasks();
        const emps = await getApprovedEmployees();
        setTasks(allTasks || []);
        setEmployees(emps || []);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /* =========================
     KPI CALCULATIONS
     ========================= */

  const totalTasks = tasks.length;

  const activeTasks = tasks.filter(
    (t) => t.status !== "COMPLETED"
  ).length;

  const completedTasks = tasks.filter(
    (t) => t.status === "COMPLETED"
  ).length;

  const overloadedEmployees = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      if (t.status !== "COMPLETED") {
        map[t.assignedTo] =
          (map[t.assignedTo] || 0) + 1;
      }
    });
    return Object.values(map).filter((c) => c >= 3).length;
  }, [tasks]);

  /* =========================
     PROJECT CHART DATA
     ========================= */

  const projectTaskData = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      map[t.projectId] = (map[t.projectId] || 0) + 1;
    });
    return Object.entries(map).map(
      ([projectId, taskCount]) => ({
        projectId,
        taskCount
      })
    );
  }, [tasks]);

  const statusData = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      map[t.status] = (map[t.status] || 0) + 1;
    });
    return Object.entries(map).map(
      ([name, value]) => ({ name, value })
    );
  }, [tasks]);

  const projectInsights = useMemo(
    () => generateProjectInsights(tasks),
    [tasks]
  );

  /* =========================
     EMPLOYEE DATA
     ========================= */

  const employeeCodes = useMemo(
    () => [...new Set(tasks.map((t) => t.assignedTo))],
    [tasks]
  );

  const employeeTasks = tasks.filter(
    (t) => t.assignedTo === selectedEmployee
  );

  const employeeStatusData = useMemo(() => {
    const map = {};
    employeeTasks.forEach((t) => {
      map[t.status] = (map[t.status] || 0) + 1;
    });
    return Object.entries(map).map(
      ([name, value]) => ({ name, value })
    );
  }, [employeeTasks]);

  const employeeInsights = useMemo(
    () => generateEmployeeInsights(employeeTasks),
    [employeeTasks]
  );

  const getEmployeeLabel = (code) => {
    const emp = employees.find(
      (e) =>
        e.employeeCode === code ||
        e.employeeUserId === code
    );
    return emp?.employeeName || emp?.email || code;
  };

  if (loading) {
    return <div className="p-4">Loading insights...</div>;
  }

  return (
    <div className="manager-insights-page">
      {/* HEADER */}
      <div className="page-header">
        <h2>Manager Insights Dashboard</h2>
        <p className="text-muted">
          Project and employee performance overview
        </p>
      </div>

      {/* KPI CARDS */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span>Total Tasks</span>
          <strong>{totalTasks}</strong>
        </div>
        <div className="kpi-card warning">
          <span>Active Tasks</span>
          <strong>{activeTasks}</strong>
        </div>
        <div className="kpi-card success">
          <span>Completed</span>
          <strong>{completedTasks}</strong>
        </div>
        <div className="kpi-card danger">
          <span>Overloaded Employees</span>
          <strong>{overloadedEmployees}</strong>
        </div>
      </div>

      {/* TOGGLE */}
      <div className="insights-toggle">
        <button
          className={activeView === "PROJECT" ? "active" : ""}
          onClick={() => setActiveView("PROJECT")}
        >
          Project & Tasks
        </button>
        <button
          className={activeView === "EMPLOYEE" ? "active" : ""}
          onClick={() => setActiveView("EMPLOYEE")}
        >
          Employee Insights
        </button>
      </div>

      {/* PROJECT VIEW */}
      {activeView === "PROJECT" && (
        <>
          <div className="insights-grid">
            <div className="insight-card">
              <h6>Tasks per Project</h6>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={projectTaskData}>
                  <XAxis dataKey="projectId" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="taskCount" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="insight-card">
              <h6>Overall Task Status</h6>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={110}
                    label
                  >
                    {statusData.map((e, i) => (
                      <Cell
                        key={i}
                        fill={STATUS_COLORS[e.name]}
                      />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="ai-insight-box">
            <strong>Smart Project Insights</strong>
            <ul>
              {projectInsights.map((i, idx) => (
                <li key={idx}>{i}</li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* EMPLOYEE VIEW */}
      {activeView === "EMPLOYEE" && (
        <>
          <select
            className="form-select mb-3"
            value={selectedEmployee}
            onChange={(e) =>
              setSelectedEmployee(e.target.value)
            }
          >
            <option value="">Select Employee</option>
            {employeeCodes.map((c) => (
              <option key={c} value={c}>
                {getEmployeeLabel(c)} ({c})
              </option>
            ))}
          </select>

          {selectedEmployee && (
            <>
              <div className="insights-grid">
                <div className="insight-card">
                  <h6>Task Status (Employee)</h6>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={employeeStatusData}>
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#22c55e" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="insight-card">
                  <h6>Completion Ratio</h6>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={employeeStatusData}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={110}
                        label
                      >
                        {employeeStatusData.map((e, i) => (
                          <Cell
                            key={i}
                            fill={STATUS_COLORS[e.name]}
                          />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="ai-insight-box">
                <strong>Employee Insights</strong>
                <ul>
                  {employeeInsights.map((i, idx) => (
                    <li key={idx}>{i}</li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default ManagerInsightsDashboard;
