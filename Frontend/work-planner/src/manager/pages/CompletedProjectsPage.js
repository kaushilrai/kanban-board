import { useEffect, useMemo, useState } from "react";
import { getAllProjects } from "../../api/projectApi";

import FilterBar from "../components/FilterBar";
import ProjectGrid from "../components/ProjectGrid";

import "../styles/managerDashboard.css";

const CompletedProjectsPage = () => {
  // =========================
  // DATA STATE
  // =========================
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================
  // FILTER STATE
  // =========================
  const [searchText, setSearchText] = useState("");
  const [priority, setPriority] = useState("");
  const [deadlineSort, setDeadlineSort] = useState("");

  // =========================
  // FETCH PROJECTS
  // =========================
  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await getAllProjects();
      setProjects(response.data || []);
      setError("");
    } catch {
      setError("Unable to load completed projects at the moment.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // =========================
  // COMPLETED PROJECT FILTERING (STATUS BASED)
  // =========================
  const completedProjects = useMemo(() => {
    let result = [...projects];

    // ✅ Keep ONLY COMPLETED projects
    result = result.filter(
      (p) => p.status === "COMPLETED"
    );

    // 🔍 Search
    if (searchText.trim()) {
      result = result.filter((p) =>
        p.projectName
          ?.toLowerCase()
          .includes(searchText.toLowerCase())
      );
    }

    // 📌 Priority
    if (priority) {
      result = result.filter(
        (p) => p.priority === priority
      );
    }

    // ⏰ Deadline sort
    if (deadlineSort) {
      result.sort((a, b) => {
        const d1 = new Date(a.deadline);
        const d2 = new Date(b.deadline);
        return deadlineSort === "NEAREST"
          ? d1 - d2
          : d2 - d1;
      });
    }

    return result;
  }, [projects, searchText, priority, deadlineSort]);

  // =========================
  // RENDER
  // =========================
  return (
    <div className="manager-dashboard">
      {/* Header */}
      <div className="page-header">
        <h1>Completed Projects</h1>
        <p>
          These projects have been marked as completed by
          the manager.
        </p>
      </div>

      {/* Controls */}
      <div className="manager-controls">
        <FilterBar
          searchText={searchText}
          onSearchChange={setSearchText}
          onPriorityChange={setPriority}
          onDeadlineSortChange={setDeadlineSort}
          onStatusChange={() => {}}
        />
      </div>

      {/* States */}
      {loading && (
        <div className="state-box">
          <p>Loading completed projects...</p>
        </div>
      )}

      {error && (
        <div className="state-box error">
          <p>{error}</p>
        </div>
      )}

      {!loading &&
        !error &&
        completedProjects.length === 0 && (
          <div className="state-box">
            <p>No completed projects available.</p>
          </div>
        )}

      {!loading &&
        !error &&
        completedProjects.length > 0 && (
          <ProjectGrid projects={completedProjects} />
        )}
    </div>
  );
};

export default CompletedProjectsPage;
