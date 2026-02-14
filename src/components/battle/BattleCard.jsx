import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HPBar } from './HPBar';
import { getTypeColor } from '../../utils/typeColors';

export const BattleCard = ({ pokemon, stats, isTurn, isActive, onSelect }) => {
    if (!pokemon) return (
        <div className="w-full h-80 flex items-center justify-center bg-gray-900 border-2 border-dashed border-gray-700 rounded-xl animate-pulse">
            <span className="text-gray-500 font-mono text-sm tracking-widest">{isTurn ? 'SELECT A POKEMON' : 'WAITING...'}</span>
        </div>
    );

    const type = pokemon.types[0]?.type.name || 'normal';
    const typeColor = getTypeColor(type);

    const shake = {
        x: [0, -10, 10, -5, 5, 0],
        transition: { duration: 0.5 }
    };

    return (
        <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{
                scale: isActive ? 1.05 : 1,
                opacity: 1,
                y: isActive ? -10 : 0,
                rotateX: isActive ? 5 : 0
            }}
            whileHover={{ y: -5, scale: 1.02 }}
            className={`relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 ${isActive ? 'ring-4 ring-yellow-400 ring-opacity-50 z-20' : 'ring-1 ring-gray-700'}`}
            style={{
                background: `linear-gradient(145deg, #1f2937, #111827)`,
                borderTop: `4px solid var(--color-${type})`
            }}
        >
            <div className={`absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-gray-800/40 to-transparent z-0`}></div>

            <div className="relative z-10 p-6 flex flex-col items-center">
                <motion.div
                    className="relative w-48 h-48 mb-4 flex items-center justify-center"
                    animate={stats.hp < stats.maxHp ? shake : {}}
                >
                    <div className="absolute w-32 h-32 bg-white/5 rounded-full blur-2xl animate-pulse"></div>
                    <motion.img
                        src={pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default}
                        alt={pokemon.name}
                        className="w-40 h-40 object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] z-20"
                        animate={{
                            y: [0, -10, 0],
                            filter: isActive ? 'brightness(1.2) drop-shadow(0 0 15px rgba(255,255,255,0.3))' : 'brightness(1)'
                        }}
                        transition={{
                            y: { repeat: Infinity, duration: 3, ease: "easeInOut" },
                            default: { duration: 0.3 }
                        }}
                    />
                </motion.div>

                <div className="w-full text-center mb-2">
                    <h3 className="text-2xl font-black text-white capitalize tracking-wide drop-shadow-md mb-1">
                        {pokemon.name}
                    </h3>
                    <span className={`inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-opacity-20 text-white border border-white/10 ${typeColor}`}>
                        {type}
                    </span>
                </div>

                <div className="w-full space-y-2 mt-2 bg-black/40 p-4 rounded-xl border border-white/5 backdrop-blur-sm">
                    <div className="flex justify-between text-xs text-gray-400 font-bold uppercase mb-1">
                        <span>HP</span>
                        <span>{stats.hp}/{stats.maxHp}</span>
                    </div>

                    <HPBar current={stats.hp} max={stats.maxHp} />
                </div>
            </div>

            {isActive && (
                <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent opacity-70 blur-sm"></div>
            )}
        </motion.div>
    );
};
