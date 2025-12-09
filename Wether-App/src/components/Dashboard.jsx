import React, { useEffect, useState } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import axios from 'axios';
import WeatherCard from './WeatherCard';
import { LogOut, RefreshCw } from 'lucide-react';

const Dashboard = () => {
    const { logout, getAccessTokenSilently, user } = useAuth0();
    const audience = import.meta.env.VITE_AUTH0_AUDIENCE;
    const authRequired = import.meta.env.VITE_AUTH0_REQUIRE_LOGIN !== 'false';
    const requireApiToken = import.meta.env.VITE_AUTH0_REQUIRE_API_TOKEN === 'true';
    const [weatherData, setWeatherData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [source, setSource] = useState(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            let token = null;

            // Try to get token if Auth0 is available
            try {
                if (getAccessTokenSilently && requireApiToken && audience) {
                    const tokenParams = { authorizationParams: { audience } };
                    token = await getAccessTokenSilently(tokenParams);
                }
            } catch (err) {
                console.error('Failed to obtain Auth0 access token', err);
            }

            if (requireApiToken && audience && !token) {
                throw new Error('Authenticated session required. Unable to retrieve API access token.');
            }

            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            const response = await axios.get(`${import.meta.env.VITE_API_URL}/weather`, {
                headers,
            });
            setWeatherData(response.data.data);
            setSource(response.data.source);
            setError(null);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || err.message || 'Failed to fetch weather data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [getAccessTokenSilently, audience, requireApiToken]);

    return (
        <div className="min-h-screen bg-gray-900 text-white p-6 md:p-10">
            <header className="flex justify-between items-center mb-10 max-w-7xl mx-auto">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                        Comfort Index Dashboard
                    </h1>
                    <p className="text-gray-400 mt-1">Welcome, {user?.name || 'Guest'}</p>
                </div>
                <div className="flex items-center space-x-4">
                    <button
                        onClick={fetchData}
                        className="p-2 bg-gray-800 hover:bg-gray-700 rounded-full transition-colors"
                        title="Refresh Data"
                    >
                        <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                    </button>
                    {authRequired && logout && (
                        <button
                            onClick={() => {
                                logout({ logoutParams: { returnTo: window.location.origin } });
                            }}
                            className="flex items-center space-x-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg transition-colors"
                        >
                            <LogOut size={18} />
                            <span>Logout</span>
                        </button>
                    )}
                    {!authRequired && (
                        <button
                            onClick={() => {
                              
                                window.location.href = '/login';
                            }}
                            className="flex items-center space-x-2 px-4 py-2 bg-gray-700/60 hover:bg-gray-700 text-gray-200 rounded-lg transition-colors"
                        >
                            <LogOut size={18} />
                            <span>Logout</span>
                        </button>
                    )}
                </div>
            </header>

            <main className="max-w-7xl mx-auto">
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                {source && (
                    <div className="mb-4 text-xs text-gray-500 text-right">
                        Data Source: <span className="font-mono text-blue-400 uppercase">{source}</span>
                    </div>
                )}

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-48 bg-gray-800/50 rounded-2xl animate-pulse"></div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {weatherData.map((cityData) => (
                            <WeatherCard key={cityData.city} data={cityData} />
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
