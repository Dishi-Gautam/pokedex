import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export const HPBar = ({ current, max }) => {
    const percentage = Math.max(0, Math.min((current / max) * 100, 100));

    return (
        <div className="w-full bg-gray-900 border border-gray-700 h-6 relative rounded overflow-hidden shadow-inner">
            <motion.div
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-green-500 to-green-600 shadow-custom-glow"
                initial={{ width: '100%' }}
                animate={{ width: `${percentage}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
                style={{
                    boxShadow: '0 0 10px rgba(74, 222, 128, 0.5)',
                    background: percentage < 25 ? 'linear-gradient(to right, #ef4444, #dc2626)' :
                        percentage < 50 ? 'linear-gradient(to right, #facc15, #eab308)' :
                            'linear-gradient(to right, #22c55e, #16a34a)'
                }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-xs font-mono font-bold text-white drop-shadow-md z-10 pointer-events-none select-none">
                {Math.round(current)} / {max}
            </span>
        </div>
    );
};
