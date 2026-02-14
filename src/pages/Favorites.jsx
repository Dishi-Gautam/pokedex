import React from 'react';
import { usePokemon } from '../context/PokemonContext';
import { Link } from 'react-router-dom';
import { PokemonCard } from '../components/PokemonCard';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

export const Favorites = () => {
    const { favorites } = usePokemon();

    if (favorites.length === 0) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center"
            >
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", duration: 0.6 }}
                    className="w-40 h-40 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-full flex items-center justify-center mb-8 shadow-2xl border-4 border-white/20"
                >
                    <Heart className="w-20 h-20 text-gray-300 dark:text-gray-600" />
                </motion.div>
                <h2 className="text-4xl font-black text-gray-700 dark:text-gray-300 mb-4 tracking-tight">No Favorites Yet</h2>
                <p className="text-gray-500 dark:text-gray-400 mb-10 max-w-md mx-auto text-lg leading-relaxed">
                    You haven't added any Pokémon to your collection. Start building your dream team!
                </p>
                <Link to="/" className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-10 py-4 rounded-full font-bold transition-all shadow-xl hover:shadow-2xl transform hover:-translate-y-1 text-lg min-h-[44px] flex items-center">
                    Explore Pokémon
                </Link>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="animate-fade-in"
        >
            <header className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between border-b pb-6 border-gray-200 dark:border-gray-700">
                <div>
                    <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tighter mb-3 flex items-center gap-3">
                        <Heart className="w-12 h-12 fill-red-500 text-red-500" />
                        Your Collection
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">Manage your favorite Pokémon here.</p>
                </div>
                <span className="mt-4 md:mt-0 bg-gradient-to-r from-red-500 to-red-600 text-white font-black px-6 py-3 rounded-full shadow-lg text-lg">
                    {favorites.length} Saved
                </span>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {favorites.map(pokemon => (
                    <PokemonCard key={pokemon.id} pokemon={pokemon} />
                ))}
            </div>
        </motion.div>
    );
};
