import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPokemonDetail, getPokemonSpecies, getEvolutionChain } from '../services/api';
import { usePokemon } from '../context/PokemonContext';
import { getTypeGradient, getStatColor } from '../utils/typeColors';
import { TypeBadge } from '../components/TypeBadge';
import { EvolutionChain } from '../components/EvolutionChain';
import { ArrowLeft, Heart, Scale, Ruler, Loader2, Zap, Shield, Swords } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const PokemonDetail = () => {
    const { name } = useParams();
    const { toggleFavorite, isFavorite } = usePokemon();
    const [pokemon, setPokemon] = useState(null);
    const [species, setSpecies] = useState(null);
    const [evolution, setEvolution] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            setError(null);
            try {
                const p = await getPokemonDetail(name);
                setPokemon(p);
                const s = await getPokemonSpecies(p.id);
                setSpecies(s);
                if (s.evolution_chain) {
                    const e = await getEvolutionChain(s.evolution_chain.url);
                    setEvolution(e);
                }
            } catch (err) {
                console.error(err);
                setError("Failed to load details.");
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, [name]);

    if (loading) {
        return (
            <div className="flex h-[80vh] justify-center items-center flex-col">
                <Loader2 className="w-16 h-16 animate-spin text-red-600 mb-6" />
                <p className="text-gray-500 dark:text-gray-400 font-medium text-lg animate-pulse">Analyzing Pokémon data...</p>
            </div>
        );
    }

    if (error || !pokemon) {
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
            >
                <p className="text-red-500 mb-4 text-xl font-bold">{error || "Pokémon not found"}</p>
                <Link to="/" className="text-blue-500 underline hover:text-blue-600">Back to Pokédex</Link>
            </motion.div>
        );
    }

    const isFav = isFavorite(pokemon.id);
    const statMax = 255;
    const flavorText = species?.flavor_text_entries?.find(e => e.language.name === 'en')?.flavor_text.replace(/\f/g, ' ') || "No description available.";

    const primaryType = pokemon.types[0]?.type.name || 'normal';
    const gradientClass = getTypeGradient(primaryType);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="max-w-7xl mx-auto pb-12 px-4"
        >
            {/* Header Actions */}
            <div className="flex justify-between items-center mb-8 pt-4">
                <Link to="/" className="flex items-center text-gray-600 hover:text-red-600 dark:text-gray-300 dark:hover:text-red-400 transition-colors font-medium group">
                    <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" /> Back to List
                </Link>
                <motion.button
                    whileTap={{ scale: 1.2 }}
                    onClick={() => toggleFavorite(pokemon)}
                    className="group flex items-center gap-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md px-5 py-3 rounded-full shadow-lg border border-white/20 dark:border-gray-700 hover:border-red-200 dark:hover:border-red-900 transition-all min-h-[44px]"
                >
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300 group-hover:text-red-500">
                        {isFav ? 'Remove from Favorites' : 'Add to Favorites'}
                    </span>
                    <Heart className={`w-6 h-6 transition-all ${isFav ? 'fill-red-500 text-red-500 scale-110' : 'text-gray-400 group-hover:text-red-400 group-hover:scale-110'}`} />
                </motion.button>
            </div>

            {/* Immersive Hero Section */}
            <div className={`relative bg-gradient-to-br ${gradientClass} rounded-3xl overflow-hidden shadow-2xl border border-white/20 mb-10`}>
                {/* Watermark ID */}
                <div className="absolute top-8 right-8 text-white/20 dark:text-white/10 font-black text-9xl tracking-tighter pointer-events-none select-none">
                    #{String(pokemon.id).padStart(3, '0')}
                </div>

                <div className="relative z-10 grid lg:grid-cols-2 gap-12 p-12">
                    {/* Left: Floating Pokémon */}
                    <div className="flex flex-col items-center justify-center">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="relative"
                        >
                            {/* Glowing background */}
                            <div className="absolute inset-0 bg-white/30 dark:bg-white/10 rounded-full blur-[100px] scale-150"></div>

                            <motion.img
                                src={pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default}
                                alt={pokemon.name}
                                className="relative w-full max-w-md h-auto object-contain z-20 animate-float"
                                style={{ filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.5))' }}
                            />
                        </motion.div>

                        <div className="flex gap-3 mt-8">
                            {pokemon.types.map(t => (
                                <TypeBadge key={t.type.name} type={t.type.name} className="px-6 py-2.5 text-base shadow-xl" />
                            ))}
                        </div>
                    </div>

                    {/* Right: Info */}
                    <div className="flex flex-col justify-center text-white space-y-6">
                        <div>
                            <div className="text-white/70 font-mono font-bold tracking-widest text-lg mb-2">
                                #{String(pokemon.id).padStart(3, '0')}
                            </div>
                            <h1 className="text-6xl md:text-7xl font-black capitalize mb-6 tracking-tighter drop-shadow-2xl">
                                {pokemon.name.replace('-', ' ')}
                            </h1>
                        </div>

                        <p className="text-white/90 text-lg leading-relaxed border-l-4 border-white/50 pl-6 py-4 italic bg-black/20 backdrop-blur-sm rounded-r-2xl">
                            "{flavorText}"
                        </p>

                        <div className="grid grid-cols-2 gap-4 pt-4">
                            <div className="bg-white/20 dark:bg-black/30 backdrop-blur-md p-5 rounded-2xl flex items-center gap-4 border border-white/30">
                                <div className="bg-white/30 p-3 rounded-xl shadow-lg">
                                    <Ruler className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <div className="text-xs text-white/70 font-bold uppercase tracking-wider">Height</div>
                                    <div className="text-2xl font-black">{pokemon.height / 10} m</div>
                                </div>
                            </div>
                            <div className="bg-white/20 dark:bg-black/30 backdrop-blur-md p-5 rounded-2xl flex items-center gap-4 border border-white/30">
                                <div className="bg-white/30 p-3 rounded-xl shadow-lg">
                                    <Scale className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <div className="text-xs text-white/70 font-bold uppercase tracking-wider">Weight</div>
                                    <div className="text-2xl font-black">{pokemon.weight / 10} kg</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Section */}
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-10 shadow-xl border border-white/20 dark:border-gray-700 mb-10">
                <h2 className="text-3xl font-black mb-8 flex items-center gap-3 text-gray-900 dark:text-white">
                    <Zap className="w-8 h-8 text-yellow-500" />
                    Base Stats
                </h2>
                <div className="space-y-6">
                    {pokemon.stats.map((s, index) => {
                        const statGradient = getStatColor(s.stat.name);
                        return (
                            <div key={s.stat.name}>
                                <div className="flex justify-between text-sm mb-2 capitalize">
                                    <span className="text-gray-700 dark:text-gray-300 font-bold tracking-wide">{s.stat.name.replace('-', ' ')}</span>
                                    <span className="font-black text-lg text-gray-900 dark:text-white">{s.base_stat}</span>
                                </div>
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min((s.base_stat / statMax) * 100, 100)}%` }}
                                        transition={{ duration: 1.2, delay: index * 0.15, ease: "easeOut" }}
                                        className={`h-full rounded-full bg-gradient-to-r ${statGradient} shadow-lg`}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Evolution Chain Section */}
            <AnimatePresence>
                {evolution && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl p-10 shadow-xl border border-white/20 dark:border-gray-700"
                    >
                        <h2 className="text-3xl font-black mb-8 text-center border-b pb-6 border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white">
                            Evolution Chain
                        </h2>
                        <EvolutionChain chain={evolution.chain} />
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};
