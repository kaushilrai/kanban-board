const FilterBar = ({
  searchText,
  onSearchChange,
  onPriorityChange,
  onDeadlineSortChange,
}) => {
  return (
    <div className="filter-bar">
      {/* 🔍 Project Search */}
      <input
        type="text"
        placeholder="🔍 Search projects"
        className="filter-input"
        value={searchText}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      {/* 📌 Project Priority */}
      <select
        className="filter-select"
        onChange={(e) => onPriorityChange(e.target.value)}
      >
        <option value="">Priority</option>
        <option value="HIGH">HIGH</option>
        <option value="MEDIUM">MEDIUM</option>
        <option value="LOW">LOW</option>
      </select>

      {/* ⏰ Project Deadline Sort */}
      <select
        className="filter-select"
        onChange={(e) => onDeadlineSortChange(e.target.value)}
      >
        <option value="">Deadline</option>
        <option value="NEAREST">Nearest first</option>
        <option value="FARTHEST">Farthest first</option>
      </select>


    </div>
  );
};

export default FilterBar;
