import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FiCheck, FiX, FiEye, FiFilter, FiPackage, FiTruck } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../lib/axios';
import { formatPrice } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import Image from 'next/image';

export default function AdminManualPayments() {
    const router = useRouter();
    const { user, isAuthenticated } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('pending'); // all, pending, delivered, cancelled
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login?redirect=/admin/manual-payments');
            return;
        }
        if (user?.role !== 'admin') {
            toast.error('Access denied. Admin only.');
            router.push('/');
            return;
        }
        fetchOrders();
    }, [isAuthenticated, user, filter]);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/admin/manual-payments', {
                params: { status: filter },
            });
            setOrders(data.orders || []);
        } catch (error) {
            console.error('Error fetching orders:', error);
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleViewOrder = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const handleApprove = async (orderId) => {
        if (!confirm('পণ্য ডেলিভারি এবং পেমেন্ট সম্পন্ন হয়েছে নিশ্চিত করুন?')) return;

        setProcessing(true);
        try {
            const { data } = await api.post(`/admin/manual-payments/${orderId}/approve`);
            if (data.success) {
                toast.success('অর্ডার সফলভাবে সম্পন্ন হয়েছে!');
                fetchOrders();
                setShowModal(false);
            }
        } catch (error) {
            console.error('Error completing order:', error);
            toast.error(error.response?.data?.message || 'অর্ডার সম্পন্ন করতে ব্যর্থ');
        } finally {
            setProcessing(false);
        }
    };

    const handleReject = async (orderId) => {
        const reason = prompt('অর্ডার বাতিলের কারণ লিখুন (ঐচ্ছিক):');

        setProcessing(true);
        try {
            const { data } = await api.post(`/admin/manual-payments/${orderId}/reject`, {
                reason,
            });
            if (data.success) {
                toast.success('অর্ডার বাতিল করা হয়েছে');
                fetchOrders();
                setShowModal(false);
            }
        } catch (error) {
            console.error('Error cancelling order:', error);
            toast.error(error.response?.data?.message || 'অর্ডার বাতিল করতে ব্যর্থ');
        } finally {
            setProcessing(false);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'bg-yellow-100 text-yellow-800',
            'Pending': 'bg-yellow-100 text-yellow-800',
            approved: 'bg-green-100 text-green-800',
            'Delivered': 'bg-green-100 text-green-800',
            rejected: 'bg-red-100 text-red-800',
            'Cancelled': 'bg-red-100 text-red-800',
            cod_pending: 'bg-blue-100 text-blue-800',
        };
        return badges[status] || 'bg-gray-100 text-gray-800';
    };

    const getStatusText = (status) => {
        const texts = {
            pending: 'ডেলিভারি অপেক্ষমাণ',
            'Pending': 'ডেলিভারি অপেক্ষমাণ',
            approved: 'সম্পন্ন',
            'Delivered': 'সম্পন্ন',
            rejected: 'বাতিল',
            'Cancelled': 'বাতিল',
            cod_pending: 'প্রসেসিং',
        };
        return texts[status] || status;
    };



    if (!isAuthenticated || user?.role !== 'admin') {
        return null;
    }

    return (
        <div className="bg-gray-50 min-h-screen py-8">
            <div className="container-custom max-w-7xl mx-auto px-4">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold mb-2 flex items-center">
                        <FiPackage className="mr-3 text-primary-600" />
                        ক্যাশ অন ডেলিভারি অর্ডার
                    </h1>
                    <p className="text-gray-600">পণ্য হাতে পেয়ে টাকা পরিশোধের অর্ডার দেখুন এবং পরিচালনা করুন</p>
                    <div className="mt-3 bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
                        <p className="text-sm text-blue-800">
                            <strong>নির্দেশনা:</strong> পণ্য ডেলিভারি এবং পেমেন্ট সম্পন্ন হলে "সম্পন্ন" বাটনে ক্লিক করুন
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow-md p-4 mb-6">
                    <div className="flex items-center space-x-2">
                        <FiFilter className="text-gray-600" />
                        <span className="font-semibold text-gray-700">Filter:</span>
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setFilter('all')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'all'
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                সব অর্ডার
                            </button>
                            <button
                                onClick={() => setFilter('pending')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center ${filter === 'pending'
                                    ? 'bg-yellow-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <FiTruck className="mr-2" />
                                ডেলিভারি অপেক্ষমাণ
                            </button>
                            <button
                                onClick={() => setFilter('approved')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center ${filter === 'approved'
                                    ? 'bg-green-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <FiCheck className="mr-2" />
                                সম্পন্ন
                            </button>
                            <button
                                onClick={() => setFilter('rejected')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center ${filter === 'rejected'
                                    ? 'bg-red-500 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                <FiX className="mr-2" />
                                বাতিল
                            </button>
                        </div>
                    </div>
                </div>

                {/* Orders List */}
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto" />
                        <p className="mt-4 text-gray-600">Loading orders...</p>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-md p-12 text-center">
                        <p className="text-gray-600 text-lg">No orders found</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {orders.map((order) => (
                            <div key={order._id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h3 className="text-lg font-bold">Order #{order._id.slice(-8)}</h3>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.manualPayment?.verificationStatus || order.status)}`}>
                                                {getStatusText(order.manualPayment?.verificationStatus || order.status)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600">
                                            {new Date(order.createdAt).toLocaleString('en-US', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-primary-600">
                                            {formatPrice(order.totalAmount)}
                                        </p>
                                        <p className="text-sm font-semibold text-green-600 flex items-center justify-end">
                                            <FiPackage className="mr-1" />
                                            ক্যাশ অন ডেলিভারি
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                    <div>
                                        <p className="text-xs text-gray-600 mb-1">Customer</p>
                                        <p className="font-semibold">{order.customerName || order.user?.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-600 mb-1">Phone</p>
                                        <p className="font-semibold">{order.contactNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-600 mb-1">Items</p>
                                        <p className="font-semibold">{order.items?.length || 0} items</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-600 mb-1">Location</p>
                                        <p className="font-semibold">{order.deliveryLocation || 'N/A'}</p>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex space-x-3">
                                    <button
                                        onClick={() => handleViewOrder(order)}
                                        className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
                                    >
                                        <FiEye className="mr-2" />
                                        বিস্তারিত দেখুন
                                    </button>

                                    {order.manualPayment?.verificationStatus === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => handleApprove(order._id)}
                                                disabled={processing}
                                                className="flex-1 bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center disabled:bg-gray-400"
                                            >
                                                <FiCheck className="mr-2" />
                                                সম্পন্ন
                                            </button>
                                            <button
                                                onClick={() => handleReject(order._id)}
                                                disabled={processing}
                                                className="flex-1 bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center disabled:bg-gray-400"
                                            >
                                                <FiX className="mr-2" />
                                                বাতিল
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Order Detail Modal */}
                {showModal && selectedOrder && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
                                <h2 className="text-2xl font-bold">অর্ডারের বিস্তারিত তথ্য</h2>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="text-gray-500 hover:text-gray-700"
                                >
                                    <FiX className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Order Info */}
                                <div>
                                    <h3 className="font-semibold mb-3">অর্ডার ইনফরমেশন</h3>
                                    <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg">
                                        <div>
                                            <p className="text-sm text-gray-600">অর্ডার আইডি</p>
                                            <p className="font-semibold">{selectedOrder._id}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">তারিখ</p>
                                            <p className="font-semibold">{new Date(selectedOrder.createdAt).toLocaleString('bn-BD')}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">গ্রাহকের নাম</p>
                                            <p className="font-semibold">{selectedOrder.customerName}</p>
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-600">ফোন</p>
                                            <p className="font-semibold">{selectedOrder.contactNumber}</p>
                                        </div>
                                        <div className="col-span-2">
                                            <p className="text-sm text-gray-600">ঠিকানা</p>
                                            <p className="font-semibold">{selectedOrder.shippingAddress?.addressLine1}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Items */}
                                <div>
                                    <h3 className="font-semibold mb-3">অর্ডার আইটেম</h3>
                                    <div className="space-y-3">
                                        {selectedOrder.items?.map((item, index) => (
                                            <div key={index} className="flex items-center space-x-4 bg-gray-50 p-4 rounded-lg">
                                                {item.image && (
                                                    <div className="relative w-16 h-16 flex-shrink-0 bg-gray-200 rounded">
                                                        <Image
                                                            src={item.image}
                                                            alt={item.name}
                                                            fill
                                                            className="object-cover rounded"
                                                        />
                                                    </div>
                                                )}
                                                <div className="flex-1">
                                                    <p className="font-semibold">{item.name}</p>
                                                    <p className="text-sm text-gray-600">পরিমাণ: {item.quantity}</p>
                                                </div>
                                                <p className="font-bold">{formatPrice(item.price * item.quantity)}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Payment Details */}
                                <div>
                                    <h3 className="font-semibold mb-3">পেমেন্ট বিবরণ</h3>
                                    <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span>পেমেন্ট পদ্ধতি:</span>
                                            <span className="font-semibold text-green-600 flex items-center">
                                                <FiPackage className="mr-2" />
                                                ক্যাশ অন ডেলিভারি
                                            </span>
                                        </div>
                                        <div className="border-t pt-3 space-y-2">
                                            <div className="flex justify-between">
                                                <span>সাবটোটাল:</span>
                                                <span>{formatPrice(selectedOrder.subtotal)}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>ডেলিভারি ফি:</span>
                                                <span>{formatPrice(selectedOrder.deliveryFee)}</span>
                                            </div>
                                            <div className="flex justify-between text-lg font-bold">
                                                <span>মোট:</span>
                                                <span className="text-primary-600">{formatPrice(selectedOrder.totalAmount)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                {selectedOrder.manualPayment?.verificationStatus === 'pending' && (
                                    <div className="flex space-x-4 pt-4 border-t">
                                        <button
                                            onClick={() => handleApprove(selectedOrder._id)}
                                            disabled={processing}
                                            className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center disabled:bg-gray-400"
                                        >
                                            <FiCheck className="mr-2" />
                                            {processing ? 'প্রসেস হচ্ছে...' : 'ডেলিভারি সম্পন্ন ✓'}
                                        </button>
                                        <button
                                            onClick={() => handleReject(selectedOrder._id)}
                                            disabled={processing}
                                            className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center disabled:bg-gray-400"
                                        >
                                            <FiX className="mr-2" />
                                            {processing ? 'প্রসেস হচ্ছে...' : 'অর্ডার বাতিল'}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
