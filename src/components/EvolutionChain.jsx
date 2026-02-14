import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

const EvolutionNode = ({ species, evolves_to }) => {
    // Extract ID from URL: https://pokeapi.co/api/v2/pokemon-species/1/
    const id = species.url.split('/').filter(Boolean).pop();
    const image = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

    return (
        <div className="flex flex-col md:flex-row items-center gap-6">
            <Link to={`/pokemon/${species.name}`} className="flex flex-col items-center group">
                <motion.div
                    whileHover={{ scale: 1.1, y: -5 }}
                    className="relative w-36 h-36 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-full flex items-center justify-center mb-3 transition-all border-4 border-transparent group-hover:border-red-200 dark:group-hover:border-red-900/50 shadow-xl group-hover:shadow-2xl"
                >
                    <div className="absolute inset-0 bg-white/20 dark:bg-white/5 rounded-full blur-xl group-hover:blur-2xl transition-all"></div>
                    <img
                        src={image}
                        alt={species.name}
                        className="relative w-28 h-28 object-contain z-10"
                        style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))' }}
                    />
                </motion.div>
                <span className="font-bold capitalize text-lg text-gray-700 dark:text-gray-300 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                    {species.name}
                </span>
            </Link>

            {evolves_to && evolves_to.length > 0 && (
                <div className="flex flex-col md:flex-row items-center gap-6">
                    <motion.div
                        animate={{ x: [0, 5, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                    >
                        <ArrowRight className="w-8 h-8 text-gray-400 dark:text-gray-600 rotate-90 md:rotate-0" />
                    </motion.div>
                    <div className="flex flex-col gap-6">
                        {evolves_to.map((node, index) => (
                            <EvolutionNode key={index} {...node} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export const EvolutionChain = ({ chain }) => {
    if (!chain) return null;

    return (
        <div className="flex justify-center items-center py-8 overflow-x-auto">
            <EvolutionNode {...chain} />
        </div>
    );
};
