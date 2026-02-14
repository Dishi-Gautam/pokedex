import React from 'react';
import { Link } from 'react-router-dom';
import { usePokemon } from '../context/PokemonContext';
import { getTypeGradient } from '../utils/typeColors';
import { TypeBadge } from './TypeBadge';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';

export const PokemonCard = React.forwardRef(({ pokemon }, ref) => {
    const { toggleFavorite, isFavorite } = usePokemon();
    const isFav = isFavorite(pokemon.id);

    // Image handling: official-artwork preferred
    const image = pokemon.sprites?.other?.['official-artwork']?.front_default || pokemon.sprites?.front_default;

    // Get primary type for gradient background
    const primaryType = pokemon.types[0]?.type.name || 'normal';
    const gradientClass = getTypeGradient(primaryType);

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.03, y: -8, rotate: 0.5 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            key={pokemon.id}
            className="relative group"
        >
            {/* Glass morphism card with gradient accent */}
            <div className={`relative bg-gradient-to-br ${gradientClass} rounded-3xl overflow-hidden shadow-2xl border border-white/20 backdrop-blur-xl transition-all duration-400 hover:shadow-[0_20px_50px_rgba(0,0,0,0.3)]`}>

                {/* Favorite button */}
                <div className="absolute top-4 right-4 z-10">
                    <motion.button
                        whileTap={{ scale: 1.4 }}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleFavorite(pokemon);
                        }}
                        className="p-2.5 rounded-full bg-white/80 backdrop-blur-md hover:bg-white dark:bg-black/40 dark:hover:bg-black/60 transition-all shadow-lg"
                        aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
                    >
                        <Heart className={`w-5 h-5 transition-all duration-300 ${isFav ? 'fill-red-500 text-red-500 scale-110' : 'text-gray-600 dark:text-gray-300 hover:text-red-400'}`} />
                    </motion.button>
                </div>

                <Link to={`/pokemon/${pokemon.name}`} className="block h-full">
                    {/* Image section with floating effect */}
                    <div className="relative p-8 flex justify-center items-center h-56 overflow-hidden">
                        {/* Glowing background orb */}
                        <div className="absolute w-40 h-40 bg-white/30 dark:bg-white/10 rounded-full blur-3xl transform group-hover:scale-125 transition-transform duration-500"></div>

                        <motion.img
                            src={image}
                            alt={pokemon.name}
                            className="relative w-40 h-40 object-contain z-10 transform transition-all duration-500 group-hover:scale-110"
                            style={{ filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.4))' }}
                            loading="lazy"
                            whileHover={{ y: -6 }}
                        />
                    </div>

                    {/* Info section with glass effect */}
                    <div className="bg-white/10 dark:bg-black/30 backdrop-blur-xl p-6 border-t border-white/20">
                        <p className="text-white/70 text-xs font-mono font-bold tracking-widest mb-2">
                            #{String(pokemon.id).padStart(3, '0')}
                        </p>
                        <h2 className="text-2xl font-black capitalize mb-4 text-white tracking-tight truncate drop-shadow-lg">
                            {pokemon.name.replace('-', ' ')}
                        </h2>

                        <div className="flex flex-wrap gap-2">
                            {pokemon.types.map((t) => (
                                <TypeBadge key={t.type.name} type={t.type.name} />
                            ))}
                        </div>
                    </div>
                </Link>
            </div>
        </motion.div>
    );
});

PokemonCard.displayName = 'PokemonCard';
