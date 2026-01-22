import { useState } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import KanbanColumn from './KanbanColumn';

const COLUMNS = [
    { id: 'todo', title: 'To Do', color: '#6366f1' },
    { id: 'in-progress', title: 'In Progress', color: '#f59e0b' },
    { id: 'in-review', title: 'In Review', color: '#8b5cf6' },
    { id: 'done', title: 'Done', color: '#22c55e' }
];

function KanbanBoard({ tasksByStatus, onTaskClick, onStatusChange }) {
    const [activeTask, setActiveTask] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragStart = (event) => {
        const { active } = event;
        const task = Object.values(tasksByStatus)
            .flat()
            .find(t => t.id === active.id);
        setActiveTask(task);
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (!over) {
            setActiveTask(null);
            return;
        }

        const activeId = active.id;
        const overId = over.id;

        // Find the column the task was dropped on
        let newStatus = overId;

        // If dropped on another task, find that task's column
        if (!COLUMNS.find(c => c.id === overId)) {
            const overTask = Object.values(tasksByStatus)
                .flat()
                .find(t => t.id === overId);
            if (overTask) {
                newStatus = overTask.status;
            }
        }

        // Calculate position
        const tasksInColumn = tasksByStatus[newStatus] || [];
        const overIndex = tasksInColumn.findIndex(t => t.id === overId);
        const position = overIndex >= 0 ? overIndex : tasksInColumn.length;

        if (activeTask && activeTask.status !== newStatus) {
            onStatusChange(activeId, newStatus, position);
        }

        setActiveTask(null);
    };

    const handleDragCancel = () => {
        setActiveTask(null);
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
        >
            <div className="kanban-board">
                {COLUMNS.map(column => (
                    <KanbanColumn
                        key={column.id}
                        column={column}
                        tasks={tasksByStatus[column.id] || []}
                        onTaskClick={onTaskClick}
                    />
                ))}
            </div>

            <DragOverlay>
                {activeTask ? (
                    <TaskCard task={activeTask} isDragging />
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}

export default KanbanBoard;
