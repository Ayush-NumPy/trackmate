import { useState } from 'react';

function FilterBar({ filters, onFilterChange, members }) {
    const [isExpanded, setIsExpanded] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        onFilterChange({ ...filters, [name]: value });
    };

    const handleClear = () => {
        onFilterChange({
            status: '',
            priority: '',
            owner_id: '',
            from_date: '',
            to_date: '',
            search: ''
        });
    };

    const activeFiltersCount = Object.values(filters).filter(v => v).length;

    return (
        <div className="filter-bar">
            <div className="filter-bar-main">
                <div className="search-box">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        name="search"
                        value={filters.search}
                        onChange={handleChange}
                        placeholder="Search tasks..."
                    />
                </div>

                <button
                    className={`btn btn-filter ${isExpanded ? 'active' : ''}`}
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polygon points="22,3 2,3 10,12.46 10,19 14,21 14,12.46" />
                    </svg>
                    Filters
                    {activeFiltersCount > 0 && (
                        <span className="filter-count">{activeFiltersCount}</span>
                    )}
                </button>

                {activeFiltersCount > 0 && (
                    <button className="btn btn-ghost btn-sm" onClick={handleClear}>
                        Clear all
                    </button>
                )}
            </div>

            {isExpanded && (
                <div className="filter-bar-expanded">
                    <div className="filter-group">
                        <label htmlFor="filter-status">Status</label>
                        <select
                            id="filter-status"
                            name="status"
                            value={filters.status}
                            onChange={handleChange}
                        >
                            <option value="">All Statuses</option>
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="in-review">In Review</option>
                            <option value="done">Done</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="filter-priority">Priority</label>
                        <select
                            id="filter-priority"
                            name="priority"
                            value={filters.priority}
                            onChange={handleChange}
                        >
                            <option value="">All Priorities</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="filter-owner">Owner</label>
                        <select
                            id="filter-owner"
                            name="owner_id"
                            value={filters.owner_id}
                            onChange={handleChange}
                        >
                            <option value="">All Owners</option>
                            {members.map(member => (
                                <option key={member.id} value={member.id}>{member.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="filter-from">From Date</label>
                        <input
                            type="date"
                            id="filter-from"
                            name="from_date"
                            value={filters.from_date}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="filter-group">
                        <label htmlFor="filter-to">To Date</label>
                        <input
                            type="date"
                            id="filter-to"
                            name="to_date"
                            value={filters.to_date}
                            onChange={handleChange}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default FilterBar;
