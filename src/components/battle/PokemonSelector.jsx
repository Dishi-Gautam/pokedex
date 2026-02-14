import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { getPokemonList } from '../../services/api';

export const PokemonSelector = ({ onSelect, player, mode, isHost }) => {
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPokemonList(151).then(data => {
            setList(data.results.sort(() => Math.random() - 0.5));
            setLoading(false);
        });
    }, []);

    if (loading) return <Loader2 className="animate-spin text-red-500 w-8 h-8 mx-auto" />;

    // In online mode, only Host picks P1, Client picks P2.
    if (mode === 'online') {
        if (isHost && player === 2) return <div className="text-center text-gray-500 animate-pulse">Waiting for opponent to select...</div>;
        if (!isHost && player === 1) return <div className="text-center text-gray-500 animate-pulse">Waiting for host to select...</div>;
    }

    return (
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 p-2 overflow-y-auto max-h-[50vh] custom-scroll">
            {list.slice(0, 24).map(p => (
                <motion.button
                    key={p.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.05, borderColor: '#ef4444' }}
                    onClick={() => onSelect(p)}
                    className="aspect-square bg-gray-800 rounded-xl border border-gray-700 hover:border-red-500 hover:shadow-[0_0_15px_rgba(239,68,68,0.5)] transition-all flex flex-col items-center justify-center group overflow-hidden relative"
                >
                    <img
                        src={p.sprites.front_default}
                        alt={p.name}
                        className="w-16 h-16 mb-1 drop-shadow-md group-hover:scale-110 transition-transform"
                    />
                    <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-wider group-hover:text-white transition-colors truncate w-full px-2 text-center">{p.name}</span>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-2 flex items-end justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-[10px] font-mono text-green-400">SELECT</span>
                    </div>
                </motion.button>
            ))}
        </div>
    );
};
