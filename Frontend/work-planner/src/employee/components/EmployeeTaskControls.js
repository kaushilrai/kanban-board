import { useEffect, useState } from "react";

/*
  EmployeeTaskControls
  - Search, priority filter, sort selection, reset
  - Keeps UI state in sync with parent props
*/

const PRIORITY_MAP = {
  HIGH: "high",
  MEDIUM: "medium",
  LOW: "low",
};

const REVERSE_PRIORITY_MAP = {
  high: "HIGH",
  medium: "MEDIUM",
  low: "LOW",
  all: "ALL",
};

const EmployeeTaskControls = ({
  searchTerm,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  sortField,
  sortOrder,
  onSortChange,
  onReset,
}) => {
  const [activeSort, setActiveSort] = useState(sortField);
  const [direction, setDirection] = useState(sortOrder);

  useEffect(() => {
    setActiveSort(sortField);
    setDirection(sortOrder);
  }, [sortField, sortOrder]);

  const toggleSort = () => {
    const newOrder = direction === "asc" ? "desc" : "asc";
    setDirection(newOrder);
    onSortChange(activeSort || "name", newOrder);
  };


  const isResetDisabled = () => {
    return (
      !searchTerm && 
      priorityFilter === "ALL" && 
      !activeSort
    );
  };

  return (
    <div className="controls-row">
      {/* Search */}
      <div className="search-container">
        <div className="search-bar">
          <i className="fas fa-search" aria-hidden />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      {/* Priority Filter */}
      <div className="filter-container">
        <select
          value={PRIORITY_MAP[priorityFilter] || "all"}
          onChange={(e) =>
            onPriorityChange(REVERSE_PRIORITY_MAP[e.target.value])
          }
        >
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <i className="fa-solid fa-filter select-icon" />
      </div>

      {/* Sort Field + Direction */}
      <div className={`sort-container ${activeSort ? "active" : ""}`}>
        <select
          value={activeSort || ""}
          onChange={(e) => {
            setActiveSort(e.target.value);
            onSortChange(e.target.value, "asc");
          }}
        >
          <option value="" disabled>
            Sort by
          </option>
          <option value="name">Name</option>
          <option value="priority">Priority</option>
          <option value="date">Due Date</option>
        </select>

        <button
          type="button"
          className="sort-direction"
          onClick={toggleSort}
          disabled={!activeSort}
        >
          <i
            className={`fas ${
              direction === "asc"
                ? "fa-sort-amount-up"
                : "fa-sort-amount-down"
            }`}
          />
        </button>
      </div>

      {/* Reset */}
      <button
        className={`reset-btn ${
          searchTerm || priorityFilter !== "ALL" || activeSort ? "active" : ""
        }`}
        onClick={onReset}
        disabled={isResetDisabled()}
      >
        <i className="fas fa-redo-alt" aria-hidden />
        Reset
      </button>
    </div>
  );
};

export default EmployeeTaskControls;