import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function DebugUser() {
    const [userData, setUserData] = useState(null);
    const [token, setToken] = useState(null);
    const router = useRouter();

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        setToken(storedToken);
        
        if (storedUser) {
            try {
                const parsed = JSON.parse(storedUser);
                setUserData(parsed);
            } catch (e) {
                setUserData({ error: 'Failed to parse user data', raw: storedUser });
            }
        }
    }, []);

    const forceLogout = () => {
        localStorage.clear();
        router.push('/admin-login');
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8">
                <h1 className="text-3xl font-bold mb-6">🔍 Debug User Data</h1>
                
                <div className="space-y-6">
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Token:</h2>
                        <pre className="bg-gray-100 p-4 rounded overflow-auto text-xs">
                            {token ? token.substring(0, 50) + '...' : 'No token found'}
                        </pre>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold mb-2">User Data:</h2>
                        <pre className="bg-gray-100 p-4 rounded overflow-auto">
                            {JSON.stringify(userData, null, 2)}
                        </pre>
                    </div>

                    {userData && (
                        <div className="border-t pt-6">
                            <h2 className="text-xl font-semibold mb-4">Quick Checks:</h2>
                            <div className="space-y-2">
                                <p>✅ Role: <span className="font-mono font-bold">{userData.role}</span></p>
                                <p>✅ Role Type: <span className="font-mono">{typeof userData.role}</span></p>
                                <p>✅ Is super-admin? <span className="font-bold">{userData.role === 'super-admin' ? '✅ YES' : '❌ NO'}</span></p>
                                <p>✅ Is admin? <span className="font-bold">{userData.role === 'admin' ? '✅ YES' : '❌ NO'}</span></p>
                                <p>✅ Is user? <span className="font-bold">{userData.role === 'user' ? '✅ YES' : '❌ NO'}</span></p>
                            </div>
                        </div>
                    )}

                    <div className="flex gap-4 pt-6">
                        <button 
                            onClick={() => router.push('/admin')}
                            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
                        >
                            Go to Admin Dashboard
                        </button>
                        <button 
                            onClick={forceLogout}
                            className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600"
                        >
                            Force Logout & Clear Data
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
