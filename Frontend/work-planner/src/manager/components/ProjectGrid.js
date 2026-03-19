import ProjectCard from "./ProjectCard";
import "../styles/managerDashboard.css";

const ProjectGrid = ({ projects, onProjectCompleted }) => {
  return (
    <div className="project-grid-wrapper">
      {projects.length === 0 ? (
        <p className="empty-state">No projects found.</p>
      ) : (
        <div className="project-list">
          {projects.map((project) => (
            <div
              key={project.projectId}
              className="project-row"
            >
              <ProjectCard
                project={project}
                onProjectCompleted={onProjectCompleted}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectGrid;
