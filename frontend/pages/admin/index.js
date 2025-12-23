import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { FiPackage, FiShoppingBag, FiUsers, FiGrid, FiBell, FiMessageSquare, FiDollarSign } from 'react-icons/fi';

export default function AdminDashboard() {
    const router = useRouter();
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check authentication
        const token = localStorage.getItem('token');
        const user = JSON.parse(localStorage.getItem('user') || '{}');

        console.log('Current user from localStorage:', user);
        console.log('User role:', user.role);

        if (!token || (user.role !== 'admin' && user.role !== 'super-admin')) {
            router.push('/admin-login');
        } else {
            setCurrentUser(user);
            setIsLoading(false);
        }
    }, [router]);

    const adminLinks = [
        {
            title: 'Products',
            description: 'Manage your product catalog',
            icon: FiPackage,
            href: '/admin/products',
            color: 'bg-blue-500',
        },
        {
            title: 'Add Product',
            description: 'Add new products to your store',
            icon: FiShoppingBag,
            href: '/admin/add-product',
            color: 'bg-green-500',
        },
        {
            title: 'Categories',
            description: 'Manage product categories',
            icon: FiGrid,
            href: '/admin/categories',
            color: 'bg-purple-500',
        },
        {
            title: 'Orders',
            description: 'View and manage orders',
            icon: FiUsers,
            href: '/admin/orders',
            color: 'bg-orange-500',
        },
        {
            title: 'Messages',
            description: 'View and reply to customer messages (বার্তা)',
            icon: FiMessageSquare,
            href: '/admin/messages',
            color: 'bg-teal-500',
        },
        {
            title: 'Manual Payments',
            description: 'Manage Cash on Delivery orders (ক্যাশ অন ডেলিভারি)',
            icon: FiDollarSign,
            href: '/admin/manual-payments',
            color: 'bg-indigo-500',
        },
        {
            title: 'Users',
            description: 'Manage users and roles (ব্যবহারকারী)',
            icon: FiUsers,
            href: '/admin/users',
            color: 'bg-pink-500',
            superAdminOnly: true,
        },
        {
            title: 'Action Logs',
            description: 'View admin activity logs',
            icon: FiBell,
            href: '/admin/action-logs',
            color: 'bg-yellow-500',
            superAdminOnly: true,
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
            <div className="max-w-7xl mx-auto px-3 sm:px-4">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 sm:mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <Link href="/" className="flex items-center text-gray-600 hover:text-gray-900 text-sm sm:text-base">
                            <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back to Website
                        </Link>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
                    <p className="text-sm sm:text-base text-gray-600">Manage your Bangladeshi Supershop</p>
                </div>

                {/* Quick Actions Grid */}
                {isLoading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
                        {adminLinks
                            .filter(link => {
                                // Hide super-admin only links for regular admins
                                if (link.superAdminOnly && currentUser?.role !== 'super-admin') {
                                    return false;
                                }
                                return true;
                            })
                            .map((link) => {
                                const Icon = link.icon;
                                return (
                                    <Link key={link.href} href={link.href} className="bg-white rounded-lg shadow-md p-3 sm:p-6 hover:shadow-lg transition-shadow group">
                                        <div className={`${link.color} w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center mb-2 sm:mb-4 group-hover:scale-110 transition-transform`}>
                                            <Icon className="text-white text-lg sm:text-2xl" />
                                        </div>
                                        <h3 className="text-sm sm:text-lg font-semibold text-gray-800 mb-1 sm:mb-2">
                                            {link.title}
                                        </h3>
                                        <p className="text-gray-600 text-xs sm:text-sm line-clamp-2">
                                            {link.description}
                                        </p>
                                    </Link>
                                );
                            })}
                    </div>
                )}

                {/* Quick Guide */}
                <div className="bg-gradient-to-r from-green-50 to-blue-50 border-l-4 border-green-500 rounded-lg p-4 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-3 sm:mb-4">🚀 Quick Start Guide</h2>
                    <div className="space-y-2 sm:space-y-3 text-sm sm:text-base text-gray-700">
                        <div className="flex items-start">
                            <span className="font-semibold mr-2">1.</span>
                            <div>
                                <strong>Add Products:</strong> Click "Add Product" to add items with proper categories
                            </div>
                        </div>
                        <div className="flex items-start">
                            <span className="font-semibold mr-2">2.</span>
                            <div>
                                <strong>Manage Inventory:</strong> View all products and update stock levels
                            </div>
                        </div>
                        <div className="flex items-start">
                            <span className="font-semibold mr-2">3.</span>
                            <div>
                                <strong>Organize Categories:</strong> Keep your products well-organized by subcategories
                            </div>
                        </div>
                        <div className="flex items-start">
                            <span className="font-semibold mr-2">4.</span>
                            <div>
                                <strong>Track Orders:</strong> Monitor customer orders and fulfillment
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tips Section */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">💡 Pro Tips</h3>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li>• Use high-quality images (800x800px)</li>
                            <li>• Write clear product descriptions</li>
                            <li>• Set realistic stock levels</li>
                            <li>• Mark bestsellers as featured</li>
                            <li>• Use relevant tags for SEO</li>
                        </ul>
                    </div>

                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">📚 Resources</h3>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li>• Check PRODUCT_MANAGEMENT_GUIDE.md</li>
                            <li>• Images: unsplash.com (free)</li>
                            <li>• Run seed:pro for demo data</li>
                            <li>• Test on mobile devices</li>
                            <li>• Monitor stock alerts</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
