import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';

export default function RefreshSessionPage() {
    const router = useRouter();

    useEffect(() => {
        const refreshSession = async () => {
            try {
                // Clear old token and user data
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                
                toast.info('Session cleared! Please login again.', {
                    position: 'top-center',
                    autoClose: 3000
                });
                
                // Redirect to admin login after 2 seconds
                setTimeout(() => {
                    router.push('/admin-login');
                }, 2000);
            } catch (error) {
                console.error('Error refreshing session:', error);
                router.push('/admin-login');
            }
        };

        refreshSession();
    }, [router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
                <div className="mb-6">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-600 mx-auto mb-4"></div>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Refreshing Session</h1>
                    <p className="text-gray-600">Clearing old authentication data...</p>
                </div>
                
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                    <p className="text-sm text-blue-800">
                        <strong>Why this is needed:</strong><br/>
                        Your role was updated in the database, but your login token still has the old role. 
                        Please login again to get a fresh token with Super Admin access.
                    </p>
                </div>
            </div>
        </div>
    );
}
