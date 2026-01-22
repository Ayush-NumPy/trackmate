import { useState } from 'react';

const ROLES = ['Admin', 'Manager', 'Member', 'Viewer'];
const COLORS = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'];

function TeamPanel({ members, onAddMember, onUpdateMember, onDeleteMember, onClose }) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', role: 'Member', avatar_color: '#6366f1' });
    const [loading, setLoading] = useState(false);

    const handleAdd = async () => {
        if (!formData.name.trim()) return;
        setLoading(true);
        try {
            await onAddMember(formData);
            setFormData({ name: '', role: 'Member', avatar_color: '#6366f1' });
            setShowAddForm(false);
        } catch (err) {
            console.error('Failed to add member:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (id) => {
        setLoading(true);
        try {
            await onUpdateMember(id, formData);
            setEditingId(null);
        } catch (err) {
            console.error('Failed to update member:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this team member?')) return;
        try {
            await onDeleteMember(id);
        } catch (err) {
            console.error('Failed to delete member:', err);
        }
    };

    const startEdit = (member) => {
        setEditingId(member.id);
        setFormData({ name: member.name, role: member.role, avatar_color: member.avatar_color });
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal team-panel" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Team Members</h2>
                    <button className="btn btn-icon close-btn" onClick={onClose}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <div className="modal-body">
                    <div className="team-list">
                        {members.map(member => (
                            <div key={member.id} className="team-member">
                                {editingId === member.id ? (
                                    <div className="member-edit-form">
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            placeholder="Member name"
                                        />
                                        <select
                                            value={formData.role}
                                            onChange={e => setFormData({ ...formData, role: e.target.value })}
                                        >
                                            {ROLES.map(role => (
                                                <option key={role} value={role}>{role}</option>
                                            ))}
                                        </select>
                                        <div className="color-picker">
                                            {COLORS.map(color => (
                                                <button
                                                    key={color}
                                                    type="button"
                                                    className={`color-swatch ${formData.avatar_color === color ? 'active' : ''}`}
                                                    style={{ backgroundColor: color }}
                                                    onClick={() => setFormData({ ...formData, avatar_color: color })}
                                                />
                                            ))}
                                        </div>
                                        <div className="edit-actions">
                                            <button className="btn btn-sm btn-ghost" onClick={() => setEditingId(null)}>
                                                Cancel
                                            </button>
                                            <button
                                                className="btn btn-sm btn-primary"
                                                onClick={() => handleUpdate(member.id)}
                                                disabled={loading}
                                            >
                                                Save
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="member-info">
                                            <span
                                                className="member-avatar"
                                                style={{ backgroundColor: member.avatar_color }}
                                            >
                                                {member.name.charAt(0).toUpperCase()}
                                            </span>
                                            <div className="member-details">
                                                <span className="member-name">{member.name}</span>
                                                <span className={`member-role role-${member.role.toLowerCase()}`}>
                                                    {member.role}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="member-actions">
                                            <button
                                                className="btn btn-icon btn-sm"
                                                onClick={() => startEdit(member)}
                                                title="Edit"
                                            >
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                                </svg>
                                            </button>
                                            <button
                                                className="btn btn-icon btn-sm btn-danger"
                                                onClick={() => handleDelete(member.id)}
                                                title="Remove"
                                            >
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <polyline points="3,6 5,6 21,6" />
                                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                                </svg>
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        ))}
                    </div>

                    {showAddForm ? (
                        <div className="add-member-form">
                            <h3>Add New Member</h3>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Member name"
                                autoFocus
                            />
                            <select
                                value={formData.role}
                                onChange={e => setFormData({ ...formData, role: e.target.value })}
                            >
                                {ROLES.map(role => (
                                    <option key={role} value={role}>{role}</option>
                                ))}
                            </select>
                            <div className="color-picker">
                                <label>Avatar Color:</label>
                                <div className="color-options">
                                    {COLORS.map(color => (
                                        <button
                                            key={color}
                                            type="button"
                                            className={`color-swatch ${formData.avatar_color === color ? 'active' : ''}`}
                                            style={{ backgroundColor: color }}
                                            onClick={() => setFormData({ ...formData, avatar_color: color })}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="form-actions">
                                <button className="btn btn-ghost" onClick={() => setShowAddForm(false)}>
                                    Cancel
                                </button>
                                <button
                                    className="btn btn-primary"
                                    onClick={handleAdd}
                                    disabled={loading || !formData.name.trim()}
                                >
                                    {loading ? 'Adding...' : 'Add Member'}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button
                            className="btn btn-add-member"
                            onClick={() => {
                                setFormData({ name: '', role: 'Member', avatar_color: '#6366f1' });
                                setShowAddForm(true);
                            }}
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                            Add Team Member
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TeamPanel;
