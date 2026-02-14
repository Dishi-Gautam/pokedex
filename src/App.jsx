import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { Favorites } from './pages/Favorites';
import { PokemonDetail } from './pages/PokemonDetail';
import { BattleArena } from './pages/BattleArena';
import { Navbar } from './components/Navbar';
import { AnimatePresence } from 'framer-motion';
import { BattleProvider } from './context/BattleContext';
import './index.css';

function App() {
    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-neutral-950 dark:to-neutral-900 text-gray-900 dark:text-gray-100 transition-colors duration-400">
            <Navbar />
            <main className="flex-grow container mx-auto px-4 py-10 max-w-7xl">
                <BattleProvider>
                    <AnimatePresence mode="wait">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/favorites" element={<Favorites />} />
                            <Route path="/pokemon/:name" element={<PokemonDetail />} />
                            <Route path="/battle" element={<BattleArena />} />
                        </Routes>
                    </AnimatePresence>
                </BattleProvider>
            </main>
            <footer className="text-center py-6 bg-gradient-to-r from-red-600 to-red-700 dark:from-red-900 dark:to-red-950 text-white shadow-2xl border-t border-red-500/20">
                <p className="font-medium tracking-wide">&copy; 2024 PokéPWA. Gotta Catch 'Em All! ⚡</p>
            </footer>
        </div>
    );
}

export default App;
