import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const PRIORITY_CONFIG = {
    low: { label: 'Low', color: '#22c55e', bg: 'rgba(34, 197, 94, 0.15)' },
    medium: { label: 'Medium', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' },
    high: { label: 'High', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' },
    critical: { label: 'Critical', color: '#dc2626', bg: 'rgba(220, 38, 38, 0.2)' }
};

function TaskCard({ task, onClick, isDragging }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id: task.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

    const formatDate = (dateStr) => {
        if (!dateStr) return null;
        const date = new Date(dateStr);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) return 'Today';
        if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';

        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done';

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`task-card ${isDragging ? 'is-dragging' : ''}`}
            onClick={onClick}
        >
            <div className="task-header">
                <span
                    className="priority-badge"
                    style={{
                        color: priority.color,
                        backgroundColor: priority.bg
                    }}
                >
                    {priority.label}
                </span>
                {task.attachment_count > 0 && (
                    <span className="attachment-indicator">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                        </svg>
                        {task.attachment_count}
                    </span>
                )}
            </div>

            <h4 className="task-title">{task.title}</h4>

            {task.description && (
                <p className="task-description">
                    {task.description.length > 80
                        ? task.description.substring(0, 80) + '...'
                        : task.description}
                </p>
            )}

            <div className="task-footer">
                {task.owner_name ? (
                    <div className="task-owner">
                        <span
                            className="owner-avatar"
                            style={{ backgroundColor: task.owner_avatar_color || '#6366f1' }}
                        >
                            {task.owner_name.charAt(0).toUpperCase()}
                        </span>
                        <span className="owner-name">{task.owner_name}</span>
                    </div>
                ) : (
                    <div className="task-owner unassigned">
                        <span className="owner-avatar">?</span>
                        <span className="owner-name">Unassigned</span>
                    </div>
                )}

                {task.due_date && (
                    <span className={`task-due-date ${isOverdue ? 'overdue' : ''}`}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        {formatDate(task.due_date)}
                    </span>
                )}
            </div>
        </div>
    );
}

export default TaskCard;
