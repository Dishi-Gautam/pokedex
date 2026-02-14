import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
// dynamic import used instead

const BattleContext = createContext();

const initialStats = (pokemon) => {
    if (!pokemon) return null;
    const hpBase = pokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 50;
    const attackBase = pokemon.stats.find(s => s.stat.name === 'attack')?.base_stat || 50;
    const defenseBase = pokemon.stats.find(s => s.stat.name === 'defense')?.base_stat || 50;
    const speedBase = pokemon.stats.find(s => s.stat.name === 'speed')?.base_stat || 50;

    // Extract moves (limit to 4)
    const moves = pokemon.moves.slice(0, 4).map(m => ({
        name: m.move.name,
        power: Math.floor(Math.random() * 40) + 40,
        type: 'normal',
        accuracy: 90
    }));

    if (moves.length === 0) {
        moves.push({ name: 'Tackle', power: 40, type: 'normal', accuracy: 100 });
    }

    return {
        hp: hpBase * 2,
        maxHp: hpBase * 2,
        attack: attackBase,
        defense: defenseBase,
        speed: speedBase,
        moves: moves
    };
};

export const BattleProvider = ({ children }) => {
    const [phase, setPhase] = useState('select'); // 'select', 'battle', 'end'
    const [player1, setPlayer1] = useState(null);
    const [player2, setPlayer2] = useState(null);
    const [p1Stats, setP1Stats] = useState(null);
    const [p2Stats, setP2Stats] = useState(null);
    const [turn, setTurn] = useState(1); // 1 or 2
    const [logs, setLogs] = useState([]);
    const [winner, setWinner] = useState(null);
    const [mode, setMode] = useState('pvc'); // 'pvp', 'pvc', 'online'
    const [roomId, setRoomId] = useState(null); // Peer ID
    const [isHost, setIsHost] = useState(false);
    const [isConnected, setIsConnected] = useState(false);

    const [rematchStatus, setRematchStatus] = useState('idle'); // 'idle', 'requested', 'accepted', 'declined'

    const peerRef = useRef(null);
    const connRef = useRef(null);
    const stateRef = useRef({ phase, turn, p1Stats, p2Stats, player1, player2, mode, isHost, rematchStatus });

    // Keep ref in sync
    useEffect(() => {
        stateRef.current = { phase, turn, p1Stats, p2Stats, player1, player2, mode, isHost, rematchStatus };
    }, [phase, turn, p1Stats, p2Stats, player1, player2, mode, isHost, rematchStatus]);

    // Setup Connection Logic
    const setupConnection = (conn) => {
        conn.on('open', () => {
            setIsConnected(true);
            addLog("Connected to opponent!");

            // If host, send current selection state if any
            if (stateRef.current.isHost && stateRef.current.player1) {
                sendData({ type: 'SYNC_PLAYER1', pokemon: stateRef.current.player1 });
            }
        });

        conn.on('data', (data) => {
            handleData(data);
        });

        conn.on('close', () => {
            setIsConnected(false);
            addLog("Opponent disconnected.");
            setMode('pvc'); // Fallback or end game
        });
    };

    const sendData = (data) => {
        if (connRef.current && connRef.current.open) {
            connRef.current.send(data);
        }
    };

    const handleData = (data) => {
        console.log("Received data:", data);
        switch (data.type) {
            case 'SYNC_PLAYER1':
                setPlayer1(data.pokemon);
                setP1Stats(initialStats(data.pokemon));
                break;
            case 'SYNC_PLAYER2':
                setPlayer2(data.pokemon);
                setP2Stats(initialStats(data.pokemon));
                // If we are host, receiving P2 means battle can start
                if (stateRef.current.isHost) {
                    setTimeout(() => {
                        setPhase('battle');
                        sendData({ type: 'START_BATTLE' });
                    }, 1000);
                }
                break;
            case 'START_BATTLE':
                setPhase('battle');
                setRematchStatus('idle');
                break;
            case 'ATTACK':
                // Execute the attack locally without re-sending
                performAttack(data.move, data.turn, false);
                break;
            case 'REMATCH_REQUEST':
                setRematchStatus('requested');
                addLog('Opponent wants a rematch!');
                break;
            case 'REMATCH_ACCEPT':
                setRematchStatus('accepted');
                restartGame();
                break;
            case 'REMATCH_DECLINE':
                setRematchStatus('declined');
                addLog('Opponent declined rematch.');
                break;
            default:
                break;
        }
    };

    // ... (initializeOnlineGame and joinGame same as before) ...

    const resetBattle = (fullReset = true) => {
        setPhase('select');
        setPlayer1(null);
        setPlayer2(null);
        setP1Stats(null);
        setP2Stats(null);
        setTurn(1);
        setLogs([]);
        setWinner(null);
        setRematchStatus('idle');

        if (fullReset) {
            setRoomId(null);
            setIsConnected(false);
            setIsHost(false);
            if (peerRef.current) {
                peerRef.current.destroy();
                peerRef.current = null;
            }
        }
    };

    const restartGame = () => {
        resetBattle(false);
    };

    const requestRematch = () => {
        if (mode === 'online') {
            sendData({ type: 'REMATCH_REQUEST' });
            // We set our status to 'waiting' locally to show UI
            // But for simplicity let's misuse 'requested' to mean 'pending'
            // Actually, let's just use a log or specific state.
            // Better: 'sent_request'
            setRematchStatus('sent_request');
        } else {
            resetBattle(true);
        }
    };

    const acceptRematch = () => {
        sendData({ type: 'REMATCH_ACCEPT' });
        setRematchStatus('accepted');
        restartGame();
    };

    const declineRematch = () => {
        sendData({ type: 'REMATCH_DECLINE' });
        setRematchStatus('idle');
    };

    // ... (rest of the file) ...

    return (
        <BattleContext.Provider
            value={{
                phase, player1, player2, p1Stats, p2Stats, turn, logs, winner, mode, roomId, isHost, isConnected, rematchStatus,
                setMode, resetBattle, selectPokemon, attack, initializeOnlineGame, joinGame, requestRematch, acceptRematch, declineRematch
            }}
        >
            {children}
        </BattleContext.Provider>
    );
};

export const useBattle = () => useContext(BattleContext);
