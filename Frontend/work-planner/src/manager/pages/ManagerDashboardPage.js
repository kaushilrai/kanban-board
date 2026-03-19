import { useEffect, useMemo, useRef, useState } from "react";
import { getAllProjects, createProject } from "../../api/projectApi";

import FilterBar from "../components/FilterBar";
import ProjectGrid from "../components/ProjectGrid";
import CreateProjectModal from "../components/CreateProjectModal";

import "../styles/managerDashboard.css";

const ManagerDashboardPage = () => {
  // =========================
  // DATA STATE
  // =========================
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);

  // Page-level messages
  const [successMessage, setSuccessMessage] = useState("");
  const [pageError, setPageError] = useState("");

  const successTimerRef = useRef(null);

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
      setError("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  // =========================
  // CREATE PROJECT
  // =========================
  const handleCreateProject = async (payload) => {
    if (creating) return;

    try {
      setCreating(true);
      setPageError("");

      await createProject(payload);
      setShowModal(false);
      fetchProjects();
    } catch {
      setPageError("Project creation failed. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  // =========================
  // PROJECT COMPLETION CALLBACK
  // =========================
  const handleProjectCompleted = (projectId) => {
    setProjects((prev) =>
      prev.filter((p) => p.projectId !== projectId)
    );

    setSuccessMessage(
      "Project has been moved to Completed Projects."
    );

    successTimerRef.current = setTimeout(() => {
      setSuccessMessage("");
    }, 4000);
  };

  // =========================
  // ACTIVE PROJECT FILTERING
  // =========================
  const activeProjects = useMemo(() => {
    let result = [...projects];

    result = result.filter(
      (p) => p.status === "IN_PROGRESS"
    );

    if (searchText.trim()) {
      result = result.filter((p) =>
        p.projectName
          ?.toLowerCase()
          .includes(searchText.toLowerCase())
      );
    }

    if (priority) {
      result = result.filter(
        (p) => p.priority === priority
      );
    }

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
      <div className="page-header">
        <h1>Active Projects</h1>
        <p>Manage ongoing projects and assign tasks</p>
      </div>

      {/* Page messages */}
      {successMessage && (
        <div className="project-success">
          {successMessage}
        </div>
      )}

      {pageError && (
        <div className="state-box error">
          <p>{pageError}</p>
        </div>
      )}

      <div className="manager-controls">
        <FilterBar
          searchText={searchText}
          onSearchChange={setSearchText}
          onPriorityChange={setPriority}
          onDeadlineSortChange={setDeadlineSort}
          onStatusChange={() => {}}
        />

        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
        >
          + Create Project
        </button>
      </div>

      {loading && (
        <div className="state-box">
          <p>Loading projects...</p>
        </div>
      )}

      {error && (
        <div className="state-box error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && activeProjects.length === 0 && (
        <div className="state-box">
          <p>No active projects available</p>
        </div>
      )}

      {!loading && !error && activeProjects.length > 0 && (
        <ProjectGrid
          projects={activeProjects}
          onProjectCompleted={handleProjectCompleted}
        />
      )}

      <CreateProjectModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreate={handleCreateProject}
        loading={creating}
      />
    </div>
  );
};

export default ManagerDashboardPage;
