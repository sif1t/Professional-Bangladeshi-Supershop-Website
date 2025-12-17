import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { validateMobile, validateEmail } from '../lib/utils';

export default function LoginPage() {
    const router = useRouter();
    const { login, isAuthenticated } = useAuth();
    const [loginMethod, setLoginMethod] = useState('mobile'); // 'mobile' or 'email'
    const [mobile, setMobile] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { redirect } = router.query;

    if (isAuthenticated) {
        router.push(redirect || '/account/dashboard');
        return null;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loginMethod === 'mobile') {
            if (!validateMobile(mobile)) {
                toast.error('দয়া করে একটি বৈধ বাংলাদেশী মোবাইল নম্বর লিখুন');
                return;
            }
        } else {
            if (!validateEmail(email)) {
                toast.error('দয়া করে একটি বৈধ জিমেইল ঠিকানা লিখুন');
                return;
            }
        }

        if (!password || password.length < 8) {
            toast.error('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে');
            return;
        }

        setLoading(true);
        const result = await login(
            loginMethod === 'mobile' ? mobile : null,
            loginMethod === 'email' ? email : null,
            password
        );

        if (result.success) {
            toast.success('সফলভাবে লগইন করেছেন!');
            router.push(redirect || '/account/dashboard');
        } else {
            toast.error(result.message);
        }
        setLoading(false);
    };

    return (
        <div className="bg-gray-50 min-h-screen flex items-center justify-center py-12 px-4">
            <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">স্বাগতম!</h1>
                    <p className="text-gray-600">আপনার অ্যাকাউন্টে লগইন করুন</p>
                </div>

                {/* Login Method Toggle */}
                <div className="flex mb-4 bg-gray-100 rounded-lg p-1">
                    <button
                        type="button"
                        onClick={() => setLoginMethod('mobile')}
                        className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${loginMethod === 'mobile'
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        মোবাইল নম্বর
                    </button>
                    <button
                        type="button"
                        onClick={() => setLoginMethod('email')}
                        className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${loginMethod === 'email'
                            ? 'bg-white text-primary-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                            }`}
                    >
                        জিমেইল
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {loginMethod === 'mobile' ? (
                        <div>
                            <label htmlFor="mobile" className="block text-sm font-medium mb-2">
                                মোবাইল নম্বর
                            </label>
                            <input
                                id="mobile"
                                type="tel"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value)}
                                placeholder="০১XXXXXXXXX"
                                className="input-field"
                                required
                            />
                        </div>
                    ) : (
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium mb-2">
                                জিমেইল ঠিকানা
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="example@gmail.com"
                                className="input-field"
                                required
                            />
                        </div>
                    )}

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium mb-2">
                            পাসওয়ার্ড
                        </label>
                        <div className="relative">
                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="আপনার পাসওয়ার্ধ লিখুন"
                                className="input-field pr-10"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                            পাসওয়ার্ড কমপক্ষে ৮ অক্ষর এবং একটি বিশেষ চিহ্ন (!@#$%^&*) থাকতে হবে
                        </p>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-primary py-3"
                    >
                        {loading ? 'লগইন হচ্ছে...' : 'লগইন করুন'}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-gray-600">
                        অ্যাকাউন্ট নেই?{' '}
                        <Link
                            href={redirect ? `/register?redirect=${redirect}` : '/register'}
                            className="text-primary-600 font-medium hover:underline"
                        >
                            এখানে নিবন্ধন করুন
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
