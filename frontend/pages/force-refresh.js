import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function ForceLogoutPage() {
    const router = useRouter();

    useEffect(() => {
        // Clear all auth data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Redirect to login
        setTimeout(() => {
            router.push('/admin-login?message=Please login again to refresh your access');
        }, 1000);
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Refreshing your session...</p>
            </div>
        </div>
    );
}
