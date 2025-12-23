import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FiDollarSign, FiShoppingCart, FiPackage, FiTrendingUp, FiBarChart2, FiPieChart } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../../lib/axios';
import { formatPrice } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import Image from 'next/image';

export default function AnalyticsPage() {
    const router = useRouter();
    const { user, isAuthenticated, loading } = useAuth();
    const [analytics, setAnalytics] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!loading && (!isAuthenticated || !['admin', 'super-admin'].includes(user?.role))) {
            router.push('/admin-login');
        }
    }, [user, isAuthenticated, loading, router]);

    useEffect(() => {
        if (isAuthenticated && ['admin', 'super-admin'].includes(user?.role)) {
            fetchAnalytics();
        }
    }, [isAuthenticated, user]);

    const fetchAnalytics = async () => {
        try {
            setIsLoading(true);
            const { data } = await api.get('/orders/analytics/stats');
            if (data.success) {
                setAnalytics(data.analytics);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
            toast.error('বিশ্লেষণ লোড করতে ব্যর্থ হয়েছে');
        } finally {
            setIsLoading(false);
        }
    };

    if (loading || !isAuthenticated || !['admin', 'super-admin'].includes(user?.role)) {
        return null;
    }

    if (isLoading || !analytics) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">লোড হচ্ছে...</p>
                </div>
            </div>
        );
    }

    const { overview, monthly, statusBreakdown, topProducts, revenueChart } = analytics;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container-custom max-w-7xl mx-auto px-4">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
                        <FiBarChart2 className="mr-3 text-primary-600" />
                        ব্যবসায়িক বিশ্লেষণ
                    </h1>
                    <p className="text-gray-600">আপনার ব্যবসার সম্পূর্ণ পরিসংখ্যান এবং ট্রেন্ড দেখুন</p>
                </div>

                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Revenue */}
                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <FiDollarSign className="text-4xl opacity-80" />
                            <div className="text-right">
                                <p className="text-sm opacity-90">মোট আয় (সর্বকাল)</p>
                                <h3 className="text-3xl font-bold">{formatPrice(overview.totalRevenue)}</h3>
                            </div>
                        </div>
                        <div className="text-sm opacity-90">
                            <p>সক্রিয়: {formatPrice(overview.activeRevenue)}</p>
                        </div>
                    </div>

                    {/* Total Orders */}
                    <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <FiShoppingCart className="text-4xl opacity-80" />
                            <div className="text-right">
                                <p className="text-sm opacity-90">মোট অর্ডার</p>
                                <h3 className="text-3xl font-bold">{overview.totalOrders}</h3>
                            </div>
                        </div>
                        <div className="text-sm opacity-90">
                            <p>সক্রিয়: {overview.activeOrders} | মুছে ফেলা: {overview.deletedOrders}</p>
                        </div>
                    </div>

                    {/* Products Sold */}
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <FiPackage className="text-4xl opacity-80" />
                            <div className="text-right">
                                <p className="text-sm opacity-90">মোট পণ্য বিক্রয়</p>
                                <h3 className="text-3xl font-bold">{overview.totalProductsSold}</h3>
                            </div>
                        </div>
                        <div className="text-sm opacity-90">
                            <p>সকল অর্ডার থেকে</p>
                        </div>
                    </div>

                    {/* Average Order Value */}
                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
                        <div className="flex items-center justify-between mb-4">
                            <FiTrendingUp className="text-4xl opacity-80" />
                            <div className="text-right">
                                <p className="text-sm opacity-90">গড় অর্ডার মূল্য</p>
                                <h3 className="text-3xl font-bold">{formatPrice(overview.averageOrderValue)}</h3>
                            </div>
                        </div>
                        <div className="text-sm opacity-90">
                            <p>প্রতি অর্ডার গড়</p>
                        </div>
                    </div>
                </div>

                {/* Monthly Stats & Status Breakdown */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Monthly Stats */}
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                            <FiPieChart className="mr-2 text-primary-600" />
                            এই মাসের পরিসংখ্যান
                        </h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
                                <span className="text-gray-700 font-medium">অর্ডার সংখ্যা</span>
                                <span className="text-2xl font-bold text-blue-600">{monthly.ordersThisMonth}</span>
                            </div>
                            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
                                <span className="text-gray-700 font-medium">মোট আয়</span>
                                <span className="text-2xl font-bold text-green-600">{formatPrice(monthly.revenueThisMonth)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Status Breakdown */}
                    <div className="bg-white rounded-xl shadow-lg p-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">অর্ডার স্ট্যাটাস</h2>
                        <div className="space-y-3">
                            {Object.entries(statusBreakdown).map(([status, count]) => {
                                const statusColors = {
                                    'Pending': 'bg-yellow-100 text-yellow-800',
                                    'Confirmed': 'bg-blue-100 text-blue-800',
                                    'Processing': 'bg-indigo-100 text-indigo-800',
                                    'Packed': 'bg-purple-100 text-purple-800',
                                    'Shipped': 'bg-cyan-100 text-cyan-800',
                                    'Delivered': 'bg-green-100 text-green-800',
                                    'Cancelled': 'bg-red-100 text-red-800',
                                };
                                return (
                                    <div key={status} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
                                            {status}
                                        </span>
                                        <span className="text-lg font-bold text-gray-900">{count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Revenue Chart */}
                <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                        <FiBarChart2 className="mr-2 text-primary-600" />
                        গত ৭ দিনের আয়
                    </h2>
                    <div className="overflow-x-auto">
                        <div className="flex items-end justify-between space-x-2 h-64 min-w-[600px]">
                            {revenueChart.map((day, index) => {
                                const maxRevenue = Math.max(...revenueChart.map(d => d.revenue));
                                const heightPercent = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;

                                return (
                                    <div key={index} className="flex-1 flex flex-col items-center">
                                        <div className="relative w-full bg-primary-100 rounded-t-lg hover:bg-primary-200 transition-colors group cursor-pointer" style={{ height: `${heightPercent}%`, minHeight: day.revenue > 0 ? '20px' : '2px' }}>
                                            <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs rounded py-2 px-3 whitespace-nowrap z-10">
                                                <div className="font-bold">{formatPrice(day.revenue)}</div>
                                                <div>{day.orders} অর্ডার</div>
                                            </div>
                                        </div>
                                        <div className="mt-2 text-xs text-gray-600 text-center">{day.date}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Top Products */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                        <FiTrendingUp className="mr-2 text-primary-600" />
                        সর্বাধিক বিক্রিত পণ্য
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 font-semibold text-gray-700">পণ্য</th>
                                    <th className="text-right py-3 px-4 font-semibold text-gray-700">বিক্রয় সংখ্যা</th>
                                    <th className="text-right py-3 px-4 font-semibold text-gray-700">মোট আয়</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topProducts.map((product, index) => (
                                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="py-3 px-4">
                                            <div className="flex items-center space-x-3">
                                                {product.image && (
                                                    <div className="relative w-12 h-12 flex-shrink-0 bg-gray-200 rounded">
                                                        <Image
                                                            src={product.image}
                                                            alt={product.name}
                                                            fill
                                                            className="object-cover rounded"
                                                        />
                                                    </div>
                                                )}
                                                <span className="font-medium text-gray-900">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="text-right py-3 px-4 font-semibold text-gray-900">{product.totalQuantity}</td>
                                        <td className="text-right py-3 px-4 font-bold text-primary-600">{formatPrice(product.totalRevenue)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
