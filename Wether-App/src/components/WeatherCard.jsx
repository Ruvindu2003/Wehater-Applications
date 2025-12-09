import React from 'react';
import { Wind, Droplets, Cloud, Thermometer } from 'lucide-react';

const WeatherCard = ({ data }) => {
    const { city, weather, temp, humidity, score, rank, details } = data;

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-400';
        if (score >= 60) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <div className="relative bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 group">
            <div className="absolute top-4 right-4 text-xs font-bold px-2 py-1 rounded-full bg-white/10 text-gray-300">
                Rank #{rank}
            </div>

            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-2xl font-bold text-white">{city}</h3>
                    <p className="text-gray-400 capitalize">{weather}</p>
                </div>
                <div className="text-right">
                    <div className={`text-4xl font-bold ${getScoreColor(score)}`}>{score}</div>
                    <div className="text-xs text-gray-500 uppercase tracking-wider">Comfort Score</div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="flex items-center space-x-2 text-gray-300">
                    <Thermometer size={18} className="text-orange-400" />
                    <span>{temp}°C</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-300">
                    <Droplets size={18} className="text-blue-400" />
                    <span>{humidity}%</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-300">
                    <Wind size={18} className="text-gray-400" />
                    <span>{details.wind.speed} m/s</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-300">
                    <Cloud size={18} className="text-gray-400" />
                    <span>{details.clouds.all}%</span>
                </div>
            </div>
        </div>
    );
};

export default WeatherCard;
