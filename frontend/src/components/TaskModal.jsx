import { useState, useRef, useEffect } from 'react';
import { attachmentsApi } from '../api/client';

function TaskModal({ task, members, onSave, onDelete, onClose }) {
    const [formData, setFormData] = useState({
        title: task?.title || '',
        description: task?.description || '',
        status: task?.status || 'todo',
        priority: task?.priority || 'medium',
        owner_id: task?.owner_id || '',
        due_date: task?.due_date || ''
    });
    const [attachments, setAttachments] = useState(task?.attachments || []);
    const [pendingFiles, setPendingFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingAttachments, setLoadingAttachments] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (task?.id) {
            setLoadingAttachments(true);
            attachmentsApi.getForTask(task.id)
                .then(res => setAttachments(res.data))
                .catch(console.error)
                .finally(() => setLoadingAttachments(false));
        }
    }, [task?.id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files);
        setPendingFiles(prev => [...prev, ...files]);
    };

    const handleRemovePendingFile = (index) => {
        setPendingFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleDeleteAttachment = async (attachmentId) => {
        try {
            await attachmentsApi.delete(attachmentId);
            setAttachments(prev => prev.filter(a => a.id !== attachmentId));
        } catch (err) {
            console.error('Failed to delete attachment:', err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) return;

        setLoading(true);
        try {
            const savedTask = await onSave(formData);

            // Upload pending files if any
            if (pendingFiles.length > 0 && (task?.id || savedTask?.id)) {
                const taskId = task?.id || savedTask?.id;
                await attachmentsApi.upload(taskId, pendingFiles);
            }
        } catch (err) {
            console.error('Failed to save task:', err);
        } finally {
            setLoading(false);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const getFileIcon = (fileType) => {
        if (fileType.startsWith('image/')) return '🖼️';
        if (fileType.includes('pdf')) return '📄';
        if (fileType.includes('word') || fileType.includes('document')) return '📝';
        if (fileType.includes('excel') || fileType.includes('spreadsheet')) return '📊';
        if (fileType.includes('powerpoint') || fileType.includes('presentation')) return '📑';
        return '📎';
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{task ? 'Edit Task' : 'New Task'}</h2>
                    <button className="btn btn-icon close-btn" onClick={onClose}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="modal-body">
                    <div className="form-group">
                        <label htmlFor="title">Title *</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Enter task title..."
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Add a description..."
                            rows={4}
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="status">Status</label>
                            <select id="status" name="status" value={formData.status} onChange={handleChange}>
                                <option value="todo">To Do</option>
                                <option value="in-progress">In Progress</option>
                                <option value="in-review">In Review</option>
                                <option value="done">Done</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="priority">Priority</label>
                            <select id="priority" name="priority" value={formData.priority} onChange={handleChange}>
                                <option value="low">Low</option>
                                <option value="medium">Medium</option>
                                <option value="high">High</option>
                                <option value="critical">Critical</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="owner_id">Assignee</label>
                            <select id="owner_id" name="owner_id" value={formData.owner_id} onChange={handleChange}>
                                <option value="">Unassigned</option>
                                {members.map(member => (
                                    <option key={member.id} value={member.id}>{member.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="due_date">Due Date</label>
                            <input
                                type="date"
                                id="due_date"
                                name="due_date"
                                value={formData.due_date}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Attachments</label>
                        <div
                            className="file-dropzone"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17,8 12,3 7,8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                            <p>Click to upload files</p>
                            <span>Images, PDFs, Documents (max 10MB)</span>
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv"
                                onChange={handleFileSelect}
                                style={{ display: 'none' }}
                            />
                        </div>

                        {/* Pending files */}
                        {pendingFiles.length > 0 && (
                            <div className="file-list">
                                {pendingFiles.map((file, index) => (
                                    <div key={index} className="file-item pending">
                                        <span className="file-icon">{getFileIcon(file.type)}</span>
                                        <span className="file-name">{file.name}</span>
                                        <span className="file-size">{formatFileSize(file.size)}</span>
                                        <button
                                            type="button"
                                            className="btn btn-icon btn-sm"
                                            onClick={() => handleRemovePendingFile(index)}
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <line x1="18" y1="6" x2="6" y2="18" />
                                                <line x1="6" y1="6" x2="18" y2="18" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Existing attachments */}
                        {loadingAttachments ? (
                            <div className="loading-small">Loading attachments...</div>
                        ) : attachments.length > 0 && (
                            <div className="file-list">
                                {attachments.map(attachment => (
                                    <div key={attachment.id} className="file-item">
                                        <span className="file-icon">{getFileIcon(attachment.file_type)}</span>
                                        <a
                                            href={attachmentsApi.getDownloadUrl(attachment.id)}
                                            className="file-name"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {attachment.original_name}
                                        </a>
                                        <span className="file-size">{formatFileSize(attachment.file_size)}</span>
                                        <button
                                            type="button"
                                            className="btn btn-icon btn-sm"
                                            onClick={() => handleDeleteAttachment(attachment.id)}
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                <polyline points="3,6 5,6 21,6" />
                                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                            </svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </form>

                <div className="modal-footer">
                    {task && onDelete && (
                        <button type="button" className="btn btn-danger" onClick={onDelete}>
                            Delete Task
                        </button>
                    )}
                    <div className="modal-actions">
                        <button type="button" className="btn btn-ghost" onClick={onClose}>
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            onClick={handleSubmit}
                            disabled={loading || !formData.title.trim()}
                        >
                            {loading ? 'Saving...' : (task ? 'Update Task' : 'Create Task')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TaskModal;
