import React from 'react';
import { Link } from 'react-router-dom';
import { usePokemon } from '../context/PokemonContext';
import { Sun, Moon, Heart, Swords } from 'lucide-react';
import { motion } from 'framer-motion';

export const Navbar = () => {
    const { darkMode, setDarkMode, favorites } = usePokemon();

    return (
        <nav className="bg-white/80 dark:bg-neutral-950/80 backdrop-blur-xl shadow-xl sticky top-0 z-50 transition-all duration-400 border-b border-white/20 dark:border-white/10">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center max-w-7xl">
                <Link to="/" className="text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-red-600 to-red-500 dark:from-red-400 dark:to-red-300 flex items-center gap-3 hover:scale-105 transition-transform">
                    <motion.img
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                        src="/pwa-192x192.svg"
                        alt="PokéBall"
                        className="w-10 h-10 drop-shadow-lg"
                    />
                    <span>Pokédex</span>
                </Link>
                <div className="flex items-center gap-3">
                    <Link to="/battle" className="relative p-3 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-all group min-w-[44px] flex items-center gap-2 px-4 border border-transparent hover:border-red-200 dark:hover:border-red-800" aria-label="Battle Arena">
                        <Swords className="w-6 h-6 text-gray-600 dark:text-gray-300 group-hover:text-red-500 transition-colors" />
                        <span className="hidden md:inline font-bold text-gray-600 dark:text-gray-300 group-hover:text-red-500">Battle</span>
                    </Link>

                    <Link to="/favorites" className="relative p-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all group min-w-[44px] min-h-[44px] flex items-center justify-center" aria-label="Favorites">
                        <Heart className={`w-6 h-6 transition-all duration-300 ${favorites.length > 0 ? 'fill-red-500 text-red-500 scale-110' : 'text-gray-600 dark:text-gray-300 group-hover:text-red-500 group-hover:scale-110'}`} />
                        {favorites.length > 0 && (
                            <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-black leading-none text-white bg-gradient-to-r from-red-500 to-red-600 rounded-full shadow-lg min-w-[20px]"
                            >
                                {favorites.length}
                            </motion.span>
                        )}
                    </Link>
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setDarkMode(!darkMode)}
                        className="p-3 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-all text-gray-600 dark:text-gray-300 hover:text-yellow-500 dark:hover:text-yellow-400 min-w-[44px] min-h-[44px] flex items-center justify-center"
                        aria-label="Toggle Dark Mode"
                    >
                        <motion.div
                            initial={false}
                            animate={{ rotate: darkMode ? 180 : 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            {darkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
                        </motion.div>
                    </motion.button>
                </div>
            </div>
        </nav>
    );
};
