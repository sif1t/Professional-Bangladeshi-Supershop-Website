import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/axios';
import { FiMail, FiPhone, FiUser, FiClock, FiMessageSquare, FiCheck, FiArchive, FiTrash2, FiSend, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function MessagesPage() {
    const router = useRouter();
    const { user, isAuthenticated, loading } = useAuth();
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({});
    const [pagination, setPagination] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedMessage, setSelectedMessage] = useState(null);
    const [showReplyModal, setShowReplyModal] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!loading && (!isAuthenticated || !['admin', 'super-admin'].includes(user?.role))) {
            router.push('/admin-login');
        }
    }, [user, isAuthenticated, loading, router]);

    useEffect(() => {
        if (isAuthenticated && ['admin', 'super-admin'].includes(user?.role)) {
            fetchMessages();
        }
    }, [currentPage, statusFilter, searchQuery, isAuthenticated, user]);

    const fetchMessages = async () => {
        try {
            setIsLoading(true);
            const params = new URLSearchParams({
                page: currentPage,
                limit: 20
            });

            if (statusFilter) params.append('status', statusFilter);
            if (searchQuery) params.append('search', searchQuery);

            const response = await api.get(`/contact/messages?${params}`);

            if (response.data.success) {
                setMessages(response.data.data.messages);
                setPagination(response.data.data.pagination);
                setStats(response.data.data.stats);
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
            toast.error('বার্তাগুলি লোড করতে ব্যর্থ হয়েছে');
        } finally {
            setIsLoading(false);
        }
    };

    const handleStatusChange = async (messageId, newStatus) => {
        try {
            const response = await api.put(`/contact/messages/${messageId}/status`, {
                status: newStatus
            });

            if (response.data.success) {
                toast.success('স্ট্যাটাস সফলভাবে আপডেট করা হয়েছে');
                fetchMessages();
            }
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('স্ট্যাটাস আপডেট করতে ব্যর্থ হয়েছে');
        }
    };

    const handleReply = async () => {
        if (!replyText.trim()) {
            toast.error('অনুগ্রহ করে একটি উত্তর লিখুন');
            return;
        }

        try {
            setIsSubmitting(true);
            const response = await api.put(`/contact/messages/${selectedMessage._id}/reply`, {
                reply: replyText
            });

            if (response.data.success) {
                toast.success('উত্তর সফলভাবে পাঠানো হয়েছে');
                setShowReplyModal(false);
                setReplyText('');
                setSelectedMessage(null);
                fetchMessages();
            }
        } catch (error) {
            console.error('Error sending reply:', error);
            toast.error('উত্তর পাঠাতে ব্যর্থ হয়েছে');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (messageId) => {
        if (!confirm('আপনি কি নিশ্চিত যে আপনি এই বার্তাটি মুছে ফেলতে চান?')) {
            return;
        }

        try {
            const response = await api.delete(`/contact/messages/${messageId}`);

            if (response.data.success) {
                toast.success('বার্তা সফলভাবে মুছে ফেলা হয়েছে');
                fetchMessages();
            }
        } catch (error) {
            console.error('Error deleting message:', error);
            toast.error('বার্তা মুছতে ব্যর্থ হয়েছে');
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString('bn-BD', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusBadge = (status) => {
        const badges = {
            unread: 'bg-red-100 text-red-800',
            read: 'bg-blue-100 text-blue-800',
            replied: 'bg-green-100 text-green-800',
            archived: 'bg-gray-100 text-gray-800'
        };
        return badges[status] || badges.unread;
    };

    const getStatusText = (status) => {
        const texts = {
            unread: 'অপঠিত',
            read: 'পড়া হয়েছে',
            replied: 'উত্তর দেওয়া হয়েছে',
            archived: 'সংরক্ষিত'
        };
        return texts[status] || status;
    };

    if (loading || !isAuthenticated || !['admin', 'super-admin'].includes(user?.role)) {
        return null;
    }

    return (
        <Layout title="বার্তা পরিচালনা - অ্যাডমিন প্যানেল">
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container-custom">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">বার্তা পরিচালনা</h1>
                        <p className="text-gray-600">গ্রাহকদের বার্তা দেখুন এবং উত্তর দিন</p>

                        {/* Role Info */}
                        <div className="mt-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                            <div className="flex items-start">
                                <div className="flex-shrink-0">
                                    <FiMessageSquare className="h-5 w-5 text-blue-600" />
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm text-blue-800">
                                        <strong>আপনার ভূমিকা: {user?.role === 'super-admin' ? 'সুপার অ্যাডমিন' : 'অ্যাডমিন'}</strong>
                                    </p>
                                    <p className="text-sm text-blue-700 mt-1">
                                        {user?.role === 'super-admin'
                                            ? '✅ আপনি সব বার্তা দেখতে, উত্তর দিতে, স্ট্যাটাস পরিবর্তন এবং মুছে ফেলতে পারবেন।'
                                            : '✅ আপনি সব বার্তা দেখতে, উত্তর দিতে এবং স্ট্যাটাস পরিবর্তন করতে পারবেন। (মুছে ফেলা শুধুমাত্র সুপার অ্যাডমিন করতে পারবেন)'
                                        }
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-white rounded-lg shadow p-4">
                            <div className="text-2xl font-bold text-gray-900">
                                {(stats.unread || 0) + (stats.read || 0) + (stats.replied || 0) + (stats.archived || 0)}
                            </div>
                            <div className="text-sm text-gray-600">মোট বার্তা</div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-4">
                            <div className="text-2xl font-bold text-red-600">{stats.unread || 0}</div>
                            <div className="text-sm text-gray-600">অপঠিত</div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-4">
                            <div className="text-2xl font-bold text-blue-600">{stats.read || 0}</div>
                            <div className="text-sm text-gray-600">পড়া হয়েছে</div>
                        </div>
                        <div className="bg-white rounded-lg shadow p-4">
                            <div className="text-2xl font-bold text-green-600">{stats.replied || 0}</div>
                            <div className="text-sm text-gray-600">উত্তর দেওয়া</div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="bg-white rounded-lg shadow p-4 mb-6">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    স্ট্যাটাস অনুসারে ফিল্টার করুন
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => {
                                        setStatusFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                >
                                    <option value="">সব বার্তা</option>
                                    <option value="unread">অপঠিত</option>
                                    <option value="read">পড়া হয়েছে</option>
                                    <option value="replied">উত্তর দেওয়া হয়েছে</option>
                                    <option value="archived">সংরক্ষিত</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    অনুসন্ধান করুন
                                </label>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    placeholder="নাম, ইমেইল, বা ফোন দিয়ে অনুসন্ধান করুন"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Messages List */}
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        {isLoading ? (
                            <div className="text-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                                <p className="mt-4 text-gray-600">লোড হচ্ছে...</p>
                            </div>
                        ) : messages.length === 0 ? (
                            <div className="text-center py-12">
                                <FiMessageSquare className="mx-auto h-12 w-12 text-gray-400" />
                                <p className="mt-4 text-gray-600">কোনো বার্তা পাওয়া যায়নি</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-200">
                                {messages.map((message) => (
                                    <div
                                        key={message._id}
                                        className={`p-6 hover:bg-gray-50 transition-colors ${message.status === 'unread' ? 'bg-blue-50' : ''
                                            }`}
                                    >
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-semibold text-gray-900">
                                                        {message.name}
                                                    </h3>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(message.status)}`}>
                                                        {getStatusText(message.status)}
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                                                    <div className="flex items-center gap-1">
                                                        <FiMail size={14} />
                                                        <a href={`mailto:${message.email}`} className="hover:text-primary-600">
                                                            {message.email}
                                                        </a>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <FiPhone size={14} />
                                                        <a href={`tel:${message.phone}`} className="hover:text-primary-600">
                                                            {message.phone}
                                                        </a>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <FiClock size={14} />
                                                        {formatDate(message.createdAt)}
                                                    </div>
                                                </div>
                                                {message.subject && (
                                                    <p className="text-sm font-medium text-gray-700 mb-2">
                                                        বিষয়: {message.subject}
                                                    </p>
                                                )}
                                                <p className="text-gray-700">{message.message}</p>
                                                {message.reply && (
                                                    <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                                                        <p className="text-sm font-medium text-gray-900 mb-1">আপনার উত্তর:</p>
                                                        <p className="text-gray-700">{message.reply}</p>
                                                        <p className="text-xs text-gray-500 mt-2">
                                                            {formatDate(message.repliedAt)}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex flex-wrap gap-2">
                                            {message.status === 'unread' && (
                                                <button
                                                    onClick={() => handleStatusChange(message._id, 'read')}
                                                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2 text-sm"
                                                >
                                                    <FiCheck size={16} />
                                                    পড়া হয়েছে চিহ্নিত করুন
                                                </button>
                                            )}
                                            {!message.isReplied && (
                                                <button
                                                    onClick={() => {
                                                        setSelectedMessage(message);
                                                        setShowReplyModal(true);
                                                    }}
                                                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2 text-sm"
                                                >
                                                    <FiSend size={16} />
                                                    উত্তর দিন
                                                </button>
                                            )}
                                            {message.status !== 'archived' && (
                                                <button
                                                    onClick={() => handleStatusChange(message._id, 'archived')}
                                                    className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2 text-sm"
                                                >
                                                    <FiArchive size={16} />
                                                    সংরক্ষণ করুন
                                                </button>
                                            )}
                                            {user?.role === 'super-admin' && (
                                                <button
                                                    onClick={() => handleDelete(message._id)}
                                                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2 text-sm"
                                                >
                                                    <FiTrash2 size={16} />
                                                    মুছে ফেলুন
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="mt-6 flex justify-center gap-2">
                            <button
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                পূর্ববর্তী
                            </button>
                            <span className="px-4 py-2 bg-white border border-gray-300 rounded-lg">
                                পৃষ্ঠা {currentPage} / {pagination.pages}
                            </span>
                            <button
                                onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
                                disabled={currentPage === pagination.pages}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                পরবর্তী
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Reply Modal */}
            {showReplyModal && selectedMessage && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-2xl font-bold text-gray-900">উত্তর দিন</h2>
                                <button
                                    onClick={() => {
                                        setShowReplyModal(false);
                                        setReplyText('');
                                        setSelectedMessage(null);
                                    }}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <FiX size={24} />
                                </button>
                            </div>

                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600 mb-2">
                                    <strong>প্রেরক:</strong> {selectedMessage.name}
                                </p>
                                <p className="text-sm text-gray-600 mb-2">
                                    <strong>ইমেইল:</strong> {selectedMessage.email}
                                </p>
                                <p className="text-sm text-gray-600 mb-2">
                                    <strong>বার্তা:</strong>
                                </p>
                                <p className="text-gray-700">{selectedMessage.message}</p>
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    আপনার উত্তর
                                </label>
                                <textarea
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    rows="6"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                                    placeholder="এখানে আপনার উত্তর লিখুন..."
                                />
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleReply}
                                    disabled={isSubmitting}
                                    className="flex-1 bg-gradient-to-r from-primary-500 to-primary-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                                >
                                    {isSubmitting ? 'পাঠানো হচ্ছে...' : 'উত্তর পাঠান'}
                                </button>
                                <button
                                    onClick={() => {
                                        setShowReplyModal(false);
                                        setReplyText('');
                                        setSelectedMessage(null);
                                    }}
                                    className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
                                >
                                    বাতিল
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
}
