import React, { createContext, useContext, useState, useEffect } from 'react';

const PokemonContext = createContext();

export function PokemonProvider({ children }) {
    const [favorites, setFavorites] = useState(() => {
        const saved = localStorage.getItem('favorites');
        try {
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error("Failed to parse favorites", e);
            return [];
        }
    });

    const [darkMode, setDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') === 'dark' ||
                (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
        }
        return false;
    });

    useEffect(() => {
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }, [favorites]);

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    const toggleFavorite = (pokemon) => {
        setFavorites(prev => {
            if (prev.some(p => p.id === pokemon.id)) {
                return prev.filter(p => p.id !== pokemon.id);
            }
            return [...prev, pokemon];
        });
    };

    const isFavorite = (id) => favorites.some(p => p.id === id);

    return (
        <PokemonContext.Provider value={{ favorites, toggleFavorite, isFavorite, darkMode, setDarkMode }}>
            {children}
        </PokemonContext.Provider>
    );
}

export const usePokemon = () => useContext(PokemonContext);
