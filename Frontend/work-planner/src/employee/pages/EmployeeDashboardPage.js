import { useEffect, useState, useMemo } from "react";
import EmployeeTaskControls from "../components/EmployeeTaskControls";
import EmployeeKanbanBoard from "../components/EmployeeKanbanBoard";
import { getMyTasks } from "../../api/taskApi";
import "../styles/employeeDashboard.css";

/* Employee Dashboard page:
   - fetches tasks once on mount
   - provides filtering, sorting and kanban board
*/

const EmployeeDashboardPage = () => {
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await getMyTasks();
        setTasks(data || []);
      } catch (error) {
        console.error("Failed to fetch employee tasks", error);
      }
    };
    fetchTasks();
  }, []);

  const handleSortChange = (field, order) => {
    setSortField(field);
    setSortOrder(order);
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        (task.taskName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        ((task.description || "").toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesPriority =
        priorityFilter === "ALL" || task.priority === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchTerm, priorityFilter]);

  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      const orderMultiplier = sortOrder === "asc" ? 1 : -1;

      switch (sortField) {
        case "name":
          return (
            orderMultiplier *
            ((a.taskName || "").toLowerCase().localeCompare((b.taskName || "").toLowerCase()))
          );
        case "priority": {
          const priorityMap = { HIGH: 3, MEDIUM: 2, LOW: 1 };
          return orderMultiplier * ((priorityMap[a.priority] || 0) - (priorityMap[b.priority] || 0));
        }
        case "date":
          return orderMultiplier * (
            ((a.deadline ? new Date(a.deadline).getTime() : Infinity) -
            (b.deadline ? new Date(b.deadline).getTime() : Infinity))
          );
        default:
          return 0;
      }
    });
  }, [filteredTasks, sortField, sortOrder]);

  return (
    <div className="employee-dashboard">
      <EmployeeTaskControls
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        sortField={sortField}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        onReset={() => {
          setSearchTerm("");
          setPriorityFilter("ALL");
          setSortField(null);
          setSortOrder("asc");
        }}
      />

      <EmployeeKanbanBoard
        tasks={sortedTasks}
        onTasksUpdated={() => {
          // re-fetch tasks after updates
          getMyTasks().then((d) => setTasks(d || []));
        }}
      />
    </div>
  );
};

export default EmployeeDashboardPage;
