export const getTypeColor = (type) => {
    const colors = {
        normal: 'bg-gray-400',
        fire: 'bg-red-500',
        water: 'bg-blue-500',
        electric: 'bg-yellow-400',
        grass: 'bg-green-500',
        ice: 'bg-cyan-400',
        fighting: 'bg-red-700',
        poison: 'bg-purple-500',
        ground: 'bg-amber-600',
        flying: 'bg-indigo-300',
        psychic: 'bg-pink-500',
        bug: 'bg-lime-500',
        rock: 'bg-yellow-700',
        ghost: 'bg-purple-800',
        dragon: 'bg-indigo-600',
        steel: 'bg-slate-500',
        fairy: 'bg-pink-300',
        dark: 'bg-gray-800',
    };
    return colors[type.toLowerCase()] || 'bg-gray-400';
};

export const getTypeGradient = (type) => {
    const gradients = {
        normal: 'from-gray-400 to-gray-500',
        fire: 'from-orange-500 to-red-600',
        water: 'from-blue-400 to-cyan-600',
        electric: 'from-yellow-300 to-amber-500',
        grass: 'from-green-400 to-emerald-600',
        ice: 'from-cyan-300 to-blue-400',
        fighting: 'from-red-600 to-orange-700',
        poison: 'from-purple-500 to-pink-600',
        ground: 'from-amber-600 to-yellow-700',
        flying: 'from-indigo-300 to-sky-400',
        psychic: 'from-pink-400 to-purple-500',
        bug: 'from-lime-500 to-green-600',
        rock: 'from-yellow-700 to-amber-800',
        ghost: 'from-purple-800 to-indigo-900',
        dragon: 'from-indigo-600 to-purple-700',
        steel: 'from-slate-500 to-gray-600',
        fairy: 'from-pink-300 to-rose-400',
        dark: 'from-gray-800 to-neutral-900',
    };
    return gradients[type.toLowerCase()] || 'from-gray-400 to-gray-500';
};

export const getStatColor = (statName) => {
    const statColors = {
        hp: 'from-green-400 to-emerald-500',
        attack: 'from-red-400 to-rose-500',
        defense: 'from-blue-400 to-cyan-500',
        'special-attack': 'from-purple-400 to-pink-500',
        'special-defense': 'from-indigo-400 to-blue-500',
        speed: 'from-yellow-400 to-amber-500',
    };
    return statColors[statName.toLowerCase()] || 'from-gray-400 to-gray-500';
};
