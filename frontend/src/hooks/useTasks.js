import { useState, useEffect, useCallback } from 'react';
import { tasksApi } from '../api/client';

export function useTasks(filters = {}) {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchTasks = useCallback(async () => {
        try {
            setLoading(true);
            const response = await tasksApi.getAll(filters);
            setTasks(response.data);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [JSON.stringify(filters)]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const createTask = async (taskData) => {
        try {
            const response = await tasksApi.create(taskData);
            setTasks(prev => [...prev, response.data]);
            return response.data;
        } catch (err) {
            throw err;
        }
    };

    const updateTask = async (id, taskData) => {
        try {
            const response = await tasksApi.update(id, taskData);
            setTasks(prev => prev.map(t => t.id === id ? response.data : t));
            return response.data;
        } catch (err) {
            throw err;
        }
    };

    const updateTaskStatus = async (id, status, position) => {
        try {
            const response = await tasksApi.updateStatus(id, status, position);
            setTasks(prev => prev.map(t => t.id === id ? response.data : t));
            return response.data;
        } catch (err) {
            throw err;
        }
    };

    const deleteTask = async (id) => {
        try {
            await tasksApi.delete(id);
            setTasks(prev => prev.filter(t => t.id !== id));
        } catch (err) {
            throw err;
        }
    };

    // Group tasks by status for Kanban
    const tasksByStatus = {
        'todo': tasks.filter(t => t.status === 'todo'),
        'in-progress': tasks.filter(t => t.status === 'in-progress'),
        'in-review': tasks.filter(t => t.status === 'in-review'),
        'done': tasks.filter(t => t.status === 'done')
    };

    return {
        tasks,
        tasksByStatus,
        loading,
        error,
        refetch: fetchTasks,
        createTask,
        updateTask,
        updateTaskStatus,
        deleteTask
    };
}

export default useTasks;
