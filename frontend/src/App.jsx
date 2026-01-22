import { useState, useEffect } from 'react';
import Header from './components/Header';
import KanbanBoard from './components/KanbanBoard';
import TaskModal from './components/TaskModal';
import FilterBar from './components/FilterBar';
import TeamPanel from './components/TeamPanel';
import useTasks from './hooks/useTasks';
import useTeam from './hooks/useTeam';

function App() {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem('theme') || 'dark';
    });
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [showTeamPanel, setShowTeamPanel] = useState(false);
    const [filters, setFilters] = useState(() => {
        // Parse filters from URL if shared link
        const params = new URLSearchParams(window.location.search);
        return {
            status: params.get('status') || '',
            priority: params.get('priority') || '',
            owner_id: params.get('owner_id') || '',
            from_date: params.get('from_date') || '',
            to_date: params.get('to_date') || '',
            search: params.get('search') || ''
        };
    });

    const {
        tasksByStatus,
        loading,
        error,
        refetch,
        createTask,
        updateTask,
        updateTaskStatus,
        deleteTask
    } = useTasks(filters);

    const { members, addMember, updateMember, deleteMember } = useTeam();

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    const handleAddTask = () => {
        setEditingTask(null);
        setShowTaskModal(true);
    };

    const handleEditTask = (task) => {
        setEditingTask(task);
        setShowTaskModal(true);
    };

    const handleSaveTask = async (taskData) => {
        try {
            if (editingTask) {
                await updateTask(editingTask.id, taskData);
            } else {
                await createTask(taskData);
            }
            setShowTaskModal(false);
            setEditingTask(null);
        } catch (err) {
            console.error('Failed to save task:', err);
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await deleteTask(taskId);
                setShowTaskModal(false);
                setEditingTask(null);
            } catch (err) {
                console.error('Failed to delete task:', err);
            }
        }
    };

    const handleStatusChange = async (taskId, newStatus, position) => {
        try {
            await updateTaskStatus(taskId, newStatus, position);
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        // Update URL with filters
        const params = new URLSearchParams();
        Object.entries(newFilters).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });
        const newUrl = params.toString()
            ? `${window.location.pathname}?${params.toString()}`
            : window.location.pathname;
        window.history.replaceState({}, '', newUrl);
    };

    return (
        <div className="app">
            <Header
                theme={theme}
                onToggleTheme={toggleTheme}
                onAddTask={handleAddTask}
                onOpenTeam={() => setShowTeamPanel(true)}
                filters={filters}
            />

            <main className="main-content">
                <FilterBar
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    members={members}
                />

                {loading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading tasks...</p>
                    </div>
                ) : error ? (
                    <div className="error-state">
                        <p>Error: {error}</p>
                        <button onClick={refetch} className="btn btn-primary">Retry</button>
                    </div>
                ) : (
                    <KanbanBoard
                        tasksByStatus={tasksByStatus}
                        onTaskClick={handleEditTask}
                        onStatusChange={handleStatusChange}
                    />
                )}
            </main>

            {showTaskModal && (
                <TaskModal
                    task={editingTask}
                    members={members}
                    onSave={handleSaveTask}
                    onDelete={editingTask ? () => handleDeleteTask(editingTask.id) : null}
                    onClose={() => {
                        setShowTaskModal(false);
                        setEditingTask(null);
                    }}
                />
            )}

            {showTeamPanel && (
                <TeamPanel
                    members={members}
                    onAddMember={addMember}
                    onUpdateMember={updateMember}
                    onDeleteMember={deleteMember}
                    onClose={() => setShowTeamPanel(false)}
                />
            )}
        </div>
    );
}

export default App;
