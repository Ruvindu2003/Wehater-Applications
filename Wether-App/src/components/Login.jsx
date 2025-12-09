import React from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { CloudSun } from 'lucide-react';

const Login = () => {
    const { loginWithRedirect, isAuthenticated, isLoading, user } = useAuth0();
    const authRequired = import.meta.env.VITE_AUTH0_REQUIRE_LOGIN !== 'false';

    console.log('Login Component Render:', { isAuthenticated, isLoading, user });

    if (isAuthenticated) {
        console.log('User is authenticated in Login component. Should be redirecting...');
    }

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 text-white">
            <div className="p-10 bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 text-center max-w-md w-full">
                <div className="flex justify-center mb-6">
                    <CloudSun size={64} className="text-blue-400" />
                </div>
                <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Weather Analytics
                </h1>
                <p className="text-gray-300 mb-8">
                    Discover the most comfortable cities with our advanced analytics.
                </p>
                <button
                    onClick={() => {
                        console.log('Get Started clicked');
                        loginWithRedirect();
                    }}
                    className="w-full py-3 px-6 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-blue-500/30 transform hover:-translate-y-1"
                >
                    Get Started
                </button>
                {!authRequired && (
                    <button
                        onClick={() => {
                            console.log('Bypass Auth0 - Going directly to dashboard');
                            window.location.href = '/dashboard';
                        }}
                        className="w-full mt-4 py-3 px-6 bg-gray-700 hover:bg-gray-600 rounded-xl font-semibold transition-all duration-300"
                    >
                        Continue Without Login (Temporary)
                    </button>
                )}
            </div>
        </div>
    );
};

export default Login;
