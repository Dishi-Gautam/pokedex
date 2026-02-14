import React, { useState, useEffect, useMemo } from 'react';
import { PokemonCard } from '../components/PokemonCard';
import { getPokemonList } from '../services/api';
import { Search, Filter, Loader2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Home = () => {
    const [pokemonList, setPokemonList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');

    // Pagination state for "Infinite Scroll" simulation
    const [visibleCount, setVisibleCount] = useState(24);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                // Fetch first 151 as requested
                const data = await getPokemonList(151, 0);
                setPokemonList(data.results);
            } catch (err) {
                setError("Failed to load Pokémon. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    // Filter logic
    const filteredPokemon = useMemo(() => {
        return pokemonList.filter(p => {
            const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                String(p.id).includes(search);
            const matchesType = typeFilter === 'all' || p.types.some(t => t.type.name === typeFilter);
            return matchesSearch && matchesType;
        });
    }, [search, typeFilter, pokemonList]);

    // Infinite scroll handler
    useEffect(() => {
        const handleScroll = () => {
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 500) {
                setVisibleCount(prev => prev + 24);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center h-[60vh]">
                <Loader2 className="w-16 h-16 animate-spin text-red-600 mb-6" />
                <p className="text-gray-500 dark:text-gray-400 font-medium text-lg animate-pulse">Catching 'em all...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-20">
                <p className="text-red-500 text-xl font-bold mb-4">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="bg-gradient-to-r from-red-500 to-red-600 text-white px-8 py-3 rounded-full hover:from-red-600 hover:to-red-700 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const types = ['all', 'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'steel', 'fairy'];

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            {/* Premium Search Bar - Sticky with Glass Effect */}
            <div className="sticky top-20 z-40 mb-10 -mx-4 px-4 py-6 backdrop-blur-xl bg-white/60 dark:bg-neutral-950/60 border-b border-white/20 dark:border-white/10 shadow-lg">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4">
                    {/* Search Input */}
                    <div className="relative flex-grow">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                        <input
                            type="text"
                            placeholder="Search Pokémon by name or ID..."
                            className="w-full pl-12 pr-12 py-4 rounded-full bg-white/80 dark:bg-black/40 backdrop-blur-lg border border-white/30 dark:border-white/10 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all shadow-md text-base min-h-[44px]"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <AnimatePresence>
                            {search && (
                                <motion.button
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    onClick={() => setSearch('')}
                                    className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                >
                                    <X className="w-4 h-4 text-gray-500" />
                                </motion.button>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Type Filter */}
                    <div className="relative min-w-[200px]">
                        <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 pointer-events-none z-10" />
                        <select
                            className="w-full pl-12 pr-4 py-4 rounded-full bg-white/80 dark:bg-black/40 backdrop-blur-lg border border-white/30 dark:border-white/10 focus:ring-2 focus:ring-red-500 focus:border-transparent appearance-none cursor-pointer shadow-md capitalize text-base min-h-[44px]"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                        >
                            {types.map(t => (
                                <option key={t} value={t} className="bg-white dark:bg-gray-800">{t}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Grid with consistent spacing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-4">
                <AnimatePresence mode="popLayout">
                    {filteredPokemon.slice(0, visibleCount).map((pokemon) => (
                        <PokemonCard key={pokemon.id} pokemon={pokemon} />
                    ))}
                </AnimatePresence>
            </div>

            {/* Empty States */}
            {filteredPokemon.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center py-20 opacity-60"
                >
                    <div className="text-6xl mb-4">🔍</div>
                    <p className="text-2xl font-bold text-gray-700 dark:text-gray-300 mb-2">No Pokémon found</p>
                    <p className="text-gray-500 dark:text-gray-400">Try adjusting your search filters.</p>
                </motion.div>
            )}

            {/* Loading Indicator for Infinite Scroll */}
            {visibleCount < filteredPokemon.length && (
                <div className="flex justify-center py-12">
                    <Loader2 className="w-10 h-10 animate-spin text-red-500" />
                </div>
            )}
        </motion.div>
    );
};
