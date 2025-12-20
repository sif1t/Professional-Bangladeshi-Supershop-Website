import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiArrowLeft, FiBell, FiPackage, FiGrid, FiCheckCircle, FiClock, FiTrash2, FiCheckSquare, FiSquare } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { API_URL } from '../../lib/api';

export default function ActionLogs() {
    const router = useRouter();
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);
    const [selectedLogs, setSelectedLogs] = useState([]);
    const [filter, setFilter] = useState({
        resourceType: 'all',
        isRead: 'all'
    });

    useEffect(() => {
        // Check if user is super-admin
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        if (!token || user.role !== 'super-admin') {
            router.push('/admin');
            return;
        }

        fetchLogs();
    }, [filter]);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filter.resourceType !== 'all') params.append('resourceType', filter.resourceType);
            if (filter.isRead !== 'all') params.append('isRead', filter.isRead);

            const res = await fetch(`${API_URL}/admin/action-logs?${params.toString()}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await res.json();

            if (data.success) {
                setLogs(data.logs || []);
                setUnreadCount(data.unreadCount || 0);
            } else {
                toast.error('Failed to fetch action logs');
            }
        } catch (error) {
            console.error('Error fetching logs:', error);
            toast.error('Failed to fetch action logs');
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            const res = await fetch(`${API_URL}/admin/action-logs/${id}/mark-read`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await res.json();

            if (data.success) {
                fetchLogs();
            }
        } catch (error) {
            console.error('Error marking as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const res = await fetch(`${API_URL}/admin/action-logs/mark-all-read`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message);
                fetchLogs();
            }
        } catch (error) {
            console.error('Error marking all as read:', error);
            toast.error('Failed to mark all as read');
        }
    };

    const deleteLog = async (id) => {
        if (!confirm('Are you sure you want to delete this action log? This cannot be undone.')) {
            return;
        }

        try {
            const res = await fetch(`${API_URL}/admin/action-logs/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });

            const data = await res.json();

            if (data.success) {
                toast.success('Action log deleted successfully');
                fetchLogs();
            } else {
                toast.error(data.message || 'Failed to delete action log');
            }
        } catch (error) {
            console.error('Error deleting log:', error);
            toast.error('Failed to delete action log');
        }
    };

    const toggleLogSelection = (logId) => {
        setSelectedLogs(prev => 
            prev.includes(logId)
                ? prev.filter(id => id !== logId)
                : [...prev, logId]
        );
    };

    const toggleSelectAll = () => {
        if (selectedLogs.length === logs.length) {
            setSelectedLogs([]);
        } else {
            setSelectedLogs(logs.map(log => log._id));
        }
    };

    const handleBulkDelete = async () => {
        if (selectedLogs.length === 0) {
            toast.error('Please select at least one log to delete');
            return;
        }

        if (!confirm(`Are you sure you want to delete ${selectedLogs.length} action logs? This cannot be undone.`)) {
            return;
        }

        try {
            const res = await fetch(`${API_URL}/admin/action-logs/bulk-delete`, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ ids: selectedLogs })
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message);
                setSelectedLogs([]);
                fetchLogs();
            } else {
                toast.error(data.message || 'Failed to delete action logs');
            }
        } catch (error) {
            console.error('Error deleting logs:', error);
            toast.error('Failed to delete action logs');
        }
    };

    const getResourceIcon = (type) => {
        switch (type) {
            case 'product':
                return <FiPackage className="text-blue-600" />;
            case 'category':
                return <FiGrid className="text-purple-600" />;
            default:
                return <FiBell className="text-gray-600" />;
        }
    };

    const getActionColor = (action) => {
        switch (action) {
            case 'activate':
                return 'bg-green-100 text-green-800';
            case 'deactivate':
                return 'bg-orange-100 text-orange-800';
            case 'delete':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getResourceLink = (resourceType, resourceId) => {
        if (!resourceId) return null;
        
        switch (resourceType) {
            case 'product':
                return `/admin/edit-product/${resourceId}`;
            case 'category':
                return `/admin/categories?edit=${resourceId}`;
            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <Link href="/admin" className="flex items-center text-gray-600 hover:text-gray-900">
                            <FiArrowLeft className="mr-2" />
                            Back to Dashboard
                        </Link>
                    </div>
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800 mb-2">Action Logs</h1>
                            <p className="text-gray-600">
                                Monitor all admin activities
                                {unreadCount > 0 && (
                                    <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-sm rounded-full">
                                        {unreadCount} unread
                                    </span>
                                )}
                            </p>
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
                            >
                                <FiCheckCircle className="mr-2" />
                                Mark All as Read
                            </button>
                        )}
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Resource Type
                            </label>
                            <select
                                value={filter.resourceType}
                                onChange={(e) => setFilter({ ...filter, resourceType: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            >
                                <option value="all">All Types</option>
                                <option value="product">Products</option>
                                <option value="category">Categories</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select
                                value={filter.isRead}
                                onChange={(e) => setFilter({ ...filter, isRead: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                            >
                                <option value="all">All</option>
                                <option value="false">Unread Only</option>
                                <option value="true">Read Only</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Logs List */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold">Action Logs ({logs.length})</h2>
                        {selectedLogs.length > 0 && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">
                                    {selectedLogs.length} selected
                                </span>
                                <button
                                    onClick={handleBulkDelete}
                                    className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-medium transition-colors flex items-center gap-1"
                                >
                                    <FiTrash2 size={14} />
                                    Delete Selected
                                </button>
                                <button
                                    onClick={() => setSelectedLogs([])}
                                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors"
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                    </div>

                    {logs.length > 0 && (
                        <div className="mb-4">
                            <button
                                onClick={toggleSelectAll}
                                className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
                            >
                                {selectedLogs.length === logs.length ? (
                                    <FiCheckSquare className="text-green-600" />
                                ) : (
                                    <FiSquare />
                                )}
                                {selectedLogs.length === logs.length ? 'Deselect All' : 'Select All'}
                            </button>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    {logs.length === 0 ? (
                        <div className="bg-white rounded-lg shadow-md p-12 text-center">
                            <FiBell className="mx-auto text-gray-400 text-5xl mb-4" />
                            <p className="text-gray-600 mb-2">No action logs found</p>
                            <p className="text-sm text-gray-400">Admin activities will appear here</p>
                        </div>
                    ) : (
                        logs.map((log) => (
                            <div
                                key={log._id}
                                className={`bg-white rounded-lg shadow-md p-6 ${!log.isRead ? 'border-l-4 border-green-500' : ''}`}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start space-x-4 flex-1">
                                        <button
                                            onClick={() => toggleLogSelection(log._id)}
                                            className="flex-shrink-0 text-gray-600 hover:text-green-600 mt-1"
                                        >
                                            {selectedLogs.includes(log._id) ? (
                                                <FiCheckSquare className="text-green-600" size={20} />
                                            ) : (
                                                <FiSquare size={20} />
                                            )}
                                        </button>
                                        <div className="flex-shrink-0 mt-1">
                                            {getResourceIcon(log.resourceType)}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2 mb-2">
                                                <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(log.action)}`}>
                                                    {log.action.toUpperCase()}
                                                </span>
                                                <span className="text-xs text-gray-500 capitalize">
                                                    {log.resourceType}
                                                </span>
                                                {!log.isRead && (
                                                    <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded">
                                                        NEW
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mb-2">
                                                <span className="text-gray-900 font-medium">{log.message}</span>
                                                {log.resourceId && (
                                                    <Link
                                                        href={getResourceLink(log.resourceType, log.resourceId)}
                                                        className="ml-2 text-green-600 hover:text-green-800 hover:underline inline-flex items-center"
                                                        title={`View ${log.resourceType}`}
                                                    >
                                                        → View {log.resourceType}
                                                    </Link>
                                                )}
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600 space-x-4">
                                                <span className="flex items-center">
                                                    <FiClock className="mr-1" />
                                                    {new Date(log.createdAt).toLocaleString('en-GB', {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </span>
                                                <span>By: {log.adminName}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2 ml-4">
                                        {!log.isRead && (
                                            <button
                                                onClick={() => markAsRead(log._id)}
                                                className="px-3 py-1 text-green-600 hover:bg-green-50 rounded-lg text-sm font-medium transition-colors"
                                            >
                                                Mark as Read
                                            </button>
                                        )}
                                        <button
                                            onClick={() => deleteLog(log._id)}
                                            className="px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg text-sm font-medium flex items-center gap-1 transition-colors"
                                            title="Delete log"
                                        >
                                            <FiTrash2 size={14} />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
