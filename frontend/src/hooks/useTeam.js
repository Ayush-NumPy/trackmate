import { useState, useEffect } from 'react';
import { teamApi } from '../api/client';

export function useTeam() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchMembers = async () => {
        try {
            setLoading(true);
            const response = await teamApi.getAll();
            setMembers(response.data);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, []);

    const addMember = async (memberData) => {
        try {
            const response = await teamApi.create(memberData);
            setMembers(prev => [...prev, response.data]);
            return response.data;
        } catch (err) {
            throw err;
        }
    };

    const updateMember = async (id, memberData) => {
        try {
            const response = await teamApi.update(id, memberData);
            setMembers(prev => prev.map(m => m.id === id ? response.data : m));
            return response.data;
        } catch (err) {
            throw err;
        }
    };

    const deleteMember = async (id) => {
        try {
            await teamApi.delete(id);
            setMembers(prev => prev.filter(m => m.id !== id));
        } catch (err) {
            throw err;
        }
    };

    return {
        members,
        loading,
        error,
        refetch: fetchMembers,
        addMember,
        updateMember,
        deleteMember
    };
}

export default useTeam;
