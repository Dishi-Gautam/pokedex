import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBattle } from '../../context/BattleContext';
import { getTypeColor } from '../../utils/typeColors';

export const BattleControls = () => {
    const { attack, turn, phase, player1, player2, p1Stats, p2Stats, mode } = useBattle();
    const [clicked, setClicked] = useState(null);

    const currentAttacker = turn === 1 ? player1 : player2;
    const currentStats = turn === 1 ? p1Stats : p2Stats;
    const isComputerTurn = mode === 'pvc' && turn === 2;

    const handleAttack = (move) => {
        if (phase !== 'battle' || isComputerTurn) return;

        setClicked(move.name);
        attack(move);
        setTimeout(() => setClicked(null), 500);
    };

    const moves = currentStats?.moves || [];

    return (
        <div className="flex flex-col items-center justify-center p-4 w-full max-w-lg">
            <AnimatePresence>
                {phase === 'battle' && (
                    <div className="grid grid-cols-2 gap-4 w-full">
                        {moves.map((move, index) => (
                            <motion.button
                                key={move.name}
                                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                                animate={{
                                    opacity: 1,
                                    scale: clicked === move.name ? 0.95 : 1,
                                    y: 0,
                                    boxShadow: clicked === move.name ? "0 0 10px rgba(239, 68, 68, 0.5)" : "0 0 0 rgba(0,0,0,0)"
                                }}
                                whileHover={!isComputerTurn ? { scale: 1.05, boxShadow: "0 0 15px rgba(239, 68, 68, 0.4)" } : {}}
                                whileTap={!isComputerTurn ? { scale: 0.95 } : {}}
                                onClick={() => handleAttack(move)}
                                disabled={isComputerTurn}
                                className={`group relative px-4 py-3 bg-gradient-to-br from-gray-800 to-gray-900 text-white rounded-xl border-2 overflow-hidden shadow-xl transition-all duration-300 ${isComputerTurn ? 'opacity-50 cursor-not-allowed grayscale border-gray-700' : 'border-gray-600 hover:border-red-500'}`}
                            >
                                <div className="relative z-10 w-full space-y-2">
                                    {/* Move Name - Prominent */}
                                    <div className="text-sm md:text-base font-black uppercase tracking-wide text-left leading-tight">
                                        {move.name.replace(/-/g, ' ')}
                                    </div>

                                    {/* Stats Row - Color Coded */}
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[10px] bg-red-600 px-2 py-0.5 rounded font-bold tracking-wider">
                                                PWR {move.power}
                                            </span>
                                            <span className="text-[10px] bg-blue-600 px-2 py-0.5 rounded font-bold tracking-wider capitalize">
                                                {move.type}
                                            </span>
                                        </div>
                                        <span className="text-[10px] text-gray-400 font-mono font-bold">
                                            {move.accuracy}%
                                        </span>
                                    </div>
                                    <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full"
                                            style={{ width: `${move.accuracy}%` }}
                                        ></div>
                                    </div>

                                </div>

                                {/* Shine effect on hover */}
                                {!isComputerTurn && (
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/0 to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                )}

                                {/* Corner accent */}
                                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-red-500/20 to-transparent rounded-bl-full"></div>
                            </motion.button>
                        ))}
                    </div>
                )}
            </AnimatePresence>

            {phase !== 'battle' && (
                <span className="text-gray-500 font-mono text-sm uppercase tracking-widest animate-pulse mt-4">
                    {phase === 'select' ? "Waiting for selection..." : "Battle Over"}
                </span>
            )}

            {isComputerTurn && phase === 'battle' && (
                <div className="mt-4 flex items-center gap-2 text-yellow-500 font-mono text-sm animate-pulse">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                    OPPONENT IS THINKING...
                </div>
            )}
        </div>
    );
};
