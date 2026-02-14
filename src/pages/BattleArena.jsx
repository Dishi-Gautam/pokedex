import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBattle } from '../context/BattleContext';
import { BattleCard } from '../components/battle/BattleCard';
import { BattleControls } from '../components/battle/BattleControls';
import { getPokemonList } from '../services/api';
import { Loader2, Swords, Trophy, RefreshCcw, User, CircuitBoard, Wifi, Copy, Check } from 'lucide-react';

const PokemonSelector = ({ onSelect, player, mode, isHost }) => {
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

export const BattleArena = () => {
    const {
        phase, player1, player2, p1Stats, p2Stats, turn, winner, logs, mode, setMode, roomId, isHost, isConnected,
        selectPokemon, resetBattle, initializeOnlineGame, joinGame
    } = useBattle();

    const [joinId, setJoinId] = useState('');
    const [copied, setCopied] = useState(false);

    const copyRoomId = () => {
        if (roomId) {
            navigator.clipboard.writeText(roomId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="min-h-screen bg-[#0f0f14] text-white font-sans overflow-hidden relative pb-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#0f0f14] to-[#0f0f14] z-0 pointer-events-none"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 z-0"></div>

            <div className="relative z-10 container mx-auto px-4 py-6 h-full flex flex-col justify-between max-w-7xl">

                {/* Header */}
                <header className="flex flex-col md:flex-row justify-between items-center mb-6 border-b border-white/10 pb-4 gap-4">
                    <div className="flex items-center gap-3">
                        <Swords className="text-red-500 w-8 h-8 animate-pulse" />
                        <h1 className="text-3xl font-black tracking-tighter italic bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent drop-shadow-sm">
                            BATTLE ARENA
                        </h1>
                    </div>

                    <div className="flex gap-4 items-center flex-wrap justify-center">
                        {phase === 'select' && !player1 && !roomId && (
                            <div className="flex bg-gray-800 rounded-full p-1 border border-gray-700">
                                <button
                                    onClick={() => setMode('pvc')}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${mode === 'pvc' ? 'bg-red-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                                >
                                    <CircuitBoard className="w-3 h-3" /> Vs CPU
                                </button>
                                <button
                                    onClick={() => setMode('online')}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${mode === 'online' ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
                                >
                                    <Wifi className="w-3 h-3" /> Online PvP
                                </button>
                            </div>
                        )}

                        {mode === 'online' && (
                            <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase border ${isConnected ? 'border-green-500 text-green-400' : 'border-yellow-500 text-yellow-500 animate-pulse'}`}>
                                {isConnected ? 'CONNECTED' : 'WAITING FOR OPPONENT'}
                            </span>
                        )}

                        {phase !== 'select' && (
                            <button
                                onClick={resetBattle}
                                className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                                title="Restart Battle"
                            >
                                <RefreshCcw className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </header>

                {/* Main Interface */}
                <div className="flex-grow flex flex-col items-center justify-center w-full max-w-6xl mx-auto min-h-[60vh]">
                    {/* Online Lobby */}
                    {mode === 'online' && !roomId && !isConnected && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full max-w-md bg-gray-900 border border-gray-700 rounded-3xl p-8 mb-8 text-center"
                        >
                            <h2 className="text-2xl font-bold mb-6">Online Multiplayer</h2>

                            <div className="space-y-6">
                                <button
                                    onClick={() => initializeOnlineGame(true)}
                                    className="w-full py-4 bg-purple-600 hover:bg-purple-700 rounded-xl font-bold text-lg shadow-lg transition-all"
                                >
                                    Create New Game
                                </button>

                                <div className="flex items-center gap-4">
                                    <div className="h-px bg-gray-700 flex-grow"></div>
                                    <span className="text-gray-500 text-sm">OR</span>
                                    <div className="h-px bg-gray-700 flex-grow"></div>
                                </div>

                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Enter Room Code"
                                        className="flex-grow bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 outline-none"
                                        value={joinId}
                                        onChange={(e) => setJoinId(e.target.value)}
                                    />
                                    <button
                                        onClick={() => joinGame(joinId)}
                                        className="px-6 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition-all disabled:opacity-50"
                                        disabled={!joinId}
                                    >
                                        Join
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {/* Room ID Display for Host */}
                    {mode === 'online' && roomId && !isConnected && (
                        <div className="w-full max-w-md bg-gray-900 border border-yellow-500/30 rounded-3xl p-8 mb-8 text-center animate-pulse">
                            <h3 className="text-gray-400 mb-2 uppercase tracking-widest text-xs">Room Code</h3>
                            <div className="flex items-center justify-center gap-4 mb-4">
                                <code className="bg-black px-4 py-2 rounded-lg text-2xl font-mono text-yellow-400">{roomId}</code>
                                <button onClick={copyRoomId} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                    {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5 text-gray-400" />}
                                </button>
                            </div>
                            <p className="text-sm text-gray-500">Share this code with your friend to start battle.</p>
                        </div>
                    )}

                    {/* Selection Phase */}
                    {phase === 'select' && (mode !== 'online' || isConnected) && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="w-full max-w-5xl bg-gray-900/80 backdrop-blur-xl border border-gray-700 rounded-3xl p-6 md:p-10 shadow-2xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500"></div>
                            <h2 className="text-3xl font-black text-center mb-2 text-white italic tracking-tight">
                                {mode === 'online' ? (isHost ? "PLAYER 1 (YOU): CHOOSE FIGHTER" : "PLAYER 2 (YOU): CHOOSE FIGHTER") : (player1 ? "PLAYER 2: CHOOSE YOUR FIGHTER" : "PLAYER 1: CHOOSE YOUR FIGHTER")}
                            </h2>
                            <p className="text-center text-gray-400 mb-8 text-sm uppercase tracking-widest">Select a Pokémon to enter the arena</p>

                            <PokemonSelector onSelect={selectPokemon} player={player1 ? 2 : 1} mode={mode} isHost={isHost} />
                        </motion.div>
                    )}

                    {/* Battle Phase */}
                    {phase !== 'select' && (
                        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-center justify-items-center relative">

                            {/* Player 1 (Left) */}
                            <div className="order-2 lg:order-1 w-full max-w-sm flex flex-col items-center lg:items-end relative">
                                <div className="mb-2 px-3 py-1 bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg text-xs font-bold tracking-widest uppercase border border-blue-400 shadow-lg z-10">
                                    {mode === 'online' ? (isHost ? 'YOU (P1)' : 'OPPONENT (P1)') : 'PLAYER 1'}
                                </div>
                                <BattleCard
                                    pokemon={player1}
                                    stats={p1Stats}
                                    isTurn={turn === 1}
                                    isActive={turn === 1}
                                />
                            </div>

                            {/* Center Controls */}
                            <div className="order-1 lg:order-2 w-full flex flex-col items-center justify-center z-20">
                                <AnimatePresence mode="wait">
                                    {phase === 'battle' && (
                                        <motion.div
                                            key="vs"
                                            initial={{ scale: 0, rotate: -180 }}
                                            animate={{ scale: 1, rotate: 0 }}
                                            exit={{ scale: 0 }}
                                            className="mb-6 relative"
                                        >
                                            <span className="text-6xl md:text-8xl font-black italic text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 drop-shadow-[0_0_20px_rgba(234,179,8,0.5)]">VS</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <BattleControls />

                                <div className="mt-6 w-full max-w-md bg-black/60 backdrop-blur-md rounded-xl p-4 border border-white/10 h-32 overflow-y-auto custom-scroll font-mono text-xs space-y-2 shadow-inner">
                                    {logs.map((log, i) => (
                                        <motion.div
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            key={i}
                                            className="text-gray-300 border-l-2 border-red-500 pl-2 py-1 leading-tight"
                                        >
                                            {log}
                                        </motion.div>
                                    ))}
                                    {logs.length === 0 && <span className="text-gray-600 italic">Battle ready... Fight!</span>}
                                </div>
                            </div>

                            {/* Player 2 (Right) */}
                            <div className="order-3 w-full max-w-sm flex flex-col items-center lg:items-start relative">
                                <div className={`mb-2 px-3 py-1 rounded-lg text-xs font-bold tracking-widest uppercase border shadow-lg z-10 ${mode === 'pvc' ? 'bg-gradient-to-r from-red-600 to-red-800 border-red-400' : 'bg-gradient-to-r from-purple-600 to-purple-800 border-purple-400'}`}>
                                    {mode === 'pvc' ? 'CPU OPPONENT' : (mode === 'online' ? (!isHost ? 'YOU (P2)' : 'OPPONENT (P2)') : 'PLAYER 2')}
                                </div>
                                <BattleCard
                                    pokemon={player2}
                                    stats={p2Stats}
                                    isTurn={turn === 2}
                                    isActive={turn === 2}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Winner Overlay */}
            <AnimatePresence>
                {winner && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.5, y: 50 }}
                            animate={{ scale: 1, y: 0 }}
                            className="bg-gradient-to-br from-gray-900 to-black border-2 border-yellow-500 rounded-3xl p-8 md:p-12 text-center shadow-[0_0_50px_rgba(234,179,8,0.3)] max-w-lg w-full relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 animate-pulse"></div>
                            <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(234,179,8,0.8)]" />
                            <h2 className="text-4xl md:text-5xl font-black text-white mb-2 uppercase tracking-tighter italic">
                                {winner === 1 ? player1.name : player2.name}
                            </h2>
                            <p className="text-yellow-400 font-bold tracking-widest text-lg md:text-xl mb-8">WINS THE BATTLE!</p>

                            <button
                                onClick={resetBattle}
                                className="bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-black uppercase px-8 py-4 rounded-full hover:scale-105 transition-transform shadow-lg hover:shadow-yellow-500/50"
                            >
                                Play Again
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
