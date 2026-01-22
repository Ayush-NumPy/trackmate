import { useDroppable } from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import TaskCard from './TaskCard';

function KanbanColumn({ column, tasks, onTaskClick }) {
    const { setNodeRef, isOver } = useDroppable({
        id: column.id,
    });

    return (
        <div
            className={`kanban-column ${isOver ? 'is-over' : ''}`}
            style={{ '--column-color': column.color }}
        >
            <div className="column-header">
                <div className="column-title">
                    <span className="column-indicator" style={{ backgroundColor: column.color }}></span>
                    <h3>{column.title}</h3>
                </div>
                <span className="column-count">{tasks.length}</span>
            </div>

            <div className="column-content" ref={setNodeRef}>
                <SortableContext
                    items={tasks.map(t => t.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {tasks.length === 0 ? (
                        <div className="column-empty">
                            <p>No tasks</p>
                        </div>
                    ) : (
                        tasks.map(task => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                onClick={() => onTaskClick(task)}
                            />
                        ))
                    )}
                </SortableContext>
            </div>
        </div>
    );
}

export default KanbanColumn;
