import React from 'react';
import { getTypeColor } from '../utils/typeColors';

export const TypeBadge = ({ type, className = '' }) => {
    const colorClass = getTypeColor(type);

    return (
        <span
            className={`px-3 py-1 rounded-full text-white text-xs font-bold capitalize shadow-sm tracking-wide ${colorClass} ${className}`}
        >
            {type}
        </span>
    );
};
