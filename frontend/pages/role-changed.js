import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function RoleChangedPage() {
    const router = useRouter();
    const { newRole } = router.query;

    const roleNames = {
        'super-admin': 'Super Admin',
        'admin': 'Admin',
        'user': 'User'
    };

    const roleBengaliNames = {
        'super-admin': 'সুপার অ্যাডমিন',
        'admin': 'অ্যাডমিন',
        'user': 'সাধারণ ইউজার'
    };

    useEffect(() => {
        // Clear old token and user data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    }, []);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 px-4">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
                {/* Icon */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-green-400 to-blue-500 rounded-full mb-4">
                        <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        🎉 Role Updated Successfully!
                    </h1>
                    {newRole && (
                        <p className="text-xl text-gray-600">
                            আপনার নতুন রোল: <span className="font-bold text-green-600">{roleBengaliNames[newRole] || roleNames[newRole]}</span>
                        </p>
                    )}
                </div>

                {/* Important Message */}
                <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6 rounded-lg mb-6">
                    <div className="flex items-start">
                        <div className="flex-shrink-0">
                            <svg className="h-6 w-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                                ⚠️ গুরুত্বপূর্ণ: আবার লগইন করুন
                            </h3>
                            <p className="text-yellow-700 mb-3">
                                আপনার রোল পরিবর্তন হয়েছে। নতুন অ্যাক্সেস পেতে অনুগ্রহ করে <strong>আবার লগইন করুন</strong>।
                            </p>
                            <div className="bg-white p-4 rounded border border-yellow-200">
                                <p className="text-sm text-gray-700 mb-2">
                                    <strong>কেন এটি প্রয়োজন?</strong>
                                </p>
                                <p className="text-sm text-gray-600">
                                    আপনার পুরানো লগইন টোকেনে পুরানো রোল সংরক্ষিত আছে। নতুন রোলের সকল ফিচার এবং পারমিশন পেতে একটি নতুন টোকেন প্রয়োজন, যা শুধুমাত্র নতুন করে লগইন করলেই পাওয়া যাবে।
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Role-specific instructions */}
                <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg mb-6">
                    <h3 className="text-lg font-semibold text-blue-800 mb-3">
                        📝 আপনার নতুন অ্যাক্সেস:
                    </h3>
                    {newRole === 'super-admin' && (
                        <ul className="space-y-2 text-blue-700">
                            <li className="flex items-start">
                                <span className="mr-2">👑</span>
                                <span>সম্পূর্ণ সিস্টেম কন্ট্রোল</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">👥</span>
                                <span>ইউজার ম্যানেজমেন্ট (রোল পরিবর্তন, ডিলিট)</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">🛠️</span>
                                <span>অ্যাডমিন তৈরি ও ম্যানেজ করা</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">⚙️</span>
                                <span>সাইট সেটিংস ও পেমেন্ট কনফিগারেশন</span>
                            </li>
                        </ul>
                    )}
                    {newRole === 'admin' && (
                        <ul className="space-y-2 text-blue-700">
                            <li className="flex items-start">
                                <span className="mr-2">📦</span>
                                <span>প্রোডাক্ট ম্যানেজমেন্ট</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">📋</span>
                                <span>অর্ডার ম্যানেজমেন্ট</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">🏷️</span>
                                <span>ক্যাটেগরি ম্যানেজমেন্ট</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">💰</span>
                                <span>পেমেন্ট ভেরিফিকেশন</span>
                            </li>
                        </ul>
                    )}
                    {newRole === 'user' && (
                        <ul className="space-y-2 text-blue-700">
                            <li className="flex items-start">
                                <span className="mr-2">🛒</span>
                                <span>শপিং ও অর্ডার করা</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">👤</span>
                                <span>প্রোফাইল ম্যানেজমেন্ট</span>
                            </li>
                            <li className="flex items-start">
                                <span className="mr-2">📦</span>
                                <span>অর্ডার ট্র্যাকিং</span>
                            </li>
                        </ul>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                    {(newRole === 'admin' || newRole === 'super-admin') ? (
                        <Link href="/admin-login" className="block w-full">
                            <button className="w-full bg-gradient-to-r from-green-500 to-blue-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-blue-700 transition shadow-lg">
                                🔐 Admin Login এ যান
                            </button>
                        </Link>
                    ) : (
                        <Link href="/login" className="block w-full">
                            <button className="w-full bg-gradient-to-r from-green-500 to-blue-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-green-600 hover:to-blue-700 transition shadow-lg">
                                🔐 Login এ যান
                            </button>
                        </Link>
                    )}
                    
                    <Link href="/" className="block w-full">
                        <button className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-200 transition">
                            🏠 হোমপেজে ফিরে যান
                        </button>
                    </Link>
                </div>

                {/* Help Text */}
                <div className="mt-6 text-center text-sm text-gray-500">
                    <p>সমস্যা হলে সুপার অ্যাডমিন বা সাপোর্ট টিমের সাথে যোগাযোগ করুন</p>
                </div>
            </div>
        </div>
    );
}
