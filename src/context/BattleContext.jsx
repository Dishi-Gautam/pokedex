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

    // Initialize PeerJS for Online Mode
    const initializeOnlineGame = async (isHosting) => {
        if (peerRef.current) return peerRef.current;

        try {
            const { Peer } = await import('peerjs');
            const peer = new Peer();
            peerRef.current = peer;

            peer.on('open', (id) => {
                console.log('My peer ID is: ' + id);
                if (isHosting) {
                    setRoomId(id);
                    setIsHost(true);
                    setMode('online');
                }
            });

            peer.on('connection', (conn) => {
                connRef.current = conn;
                setupConnection(conn);
            });

            return peer;
        } catch (error) {
            console.error("Failed to load PeerJS:", error);
            addLog("Error: Could not load multiplayer module.");
            return null;
        }
    };

    const joinGame = async (hostId) => {
        const peer = await initializeOnlineGame(false);
        if (!peer) return;

        setMode('online');

        peer.on('open', () => {
            const conn = peer.connect(hostId);
            connRef.current = conn;
            setupConnection(conn);
        });
    };

    const selectPokemon = (pokemon) => {
        if (mode === 'online') {
            if (isHost) {
                setPlayer1(pokemon);
                setP1Stats(initialStats(pokemon));
                sendData({ type: 'SYNC_PLAYER1', pokemon });
            } else {
                setPlayer2(pokemon);
                setP2Stats(initialStats(pokemon));
                sendData({ type: 'SYNC_PLAYER2', pokemon });
                // Client waits for START_BATTLE from host
            }
            return;
        }

        // Local Logic
        if (!player1) {
            setPlayer1(pokemon);
            setP1Stats(initialStats(pokemon));
        } else if (!player2) {
            setPlayer2(pokemon);
            setP2Stats(initialStats(pokemon));
            setTimeout(() => setPhase('battle'), 1000);
        }
    };

    const performAttack = (move, attackerNum, shouldBroadcast = true) => {
        const { p1Stats, p2Stats, player1, player2 } = stateRef.current;

        if (!p1Stats || !p2Stats) return;

        const attacker = attackerNum === 1 ? p1Stats : p2Stats;
        const defender = attackerNum === 1 ? p2Stats : p1Stats;
        const defenderSetter = attackerNum === 1 ? setP2Stats : setP1Stats;
        const attackerName = attackerNum === 1 ? player1.name : player2.name;
        const defenderName = attackerNum === 1 ? player2.name : player1.name;

        const damage = Math.floor(((attacker.attack * move.power) / defender.defense) / 2) + Math.floor(Math.random() * 5);
        const finalDamage = Math.max(1, damage);

        const newHp = Math.max(0, defender.hp - finalDamage);

        defenderSetter(prev => ({ ...prev, hp: newHp }));
        addLog(`${attackerName} used ${move.name}! Dealt ${finalDamage} damage!`);

        if (newHp <= 0) {
            setPhase('end');
            setWinner(attackerNum);
            addLog(`${defenderName} fainted!`);
        } else {
            const nextTurn = attackerNum === 1 ? 2 : 1;
            setTurn(nextTurn);

            // If we attacked, broadcast it
            if (shouldBroadcast && mode === 'online') {
                sendData({ type: 'ATTACK', move, turn: attackerNum });
            }

            // Computer Logic (Only runs if mode is PvC)
            if (mode === 'pvc' && nextTurn === 2 && phase !== 'end') {
                setTimeout(() => {
                    const currentP2Stats = stateRef.current.p2Stats;
                    if (!currentP2Stats) return;

                    const computerMoves = currentP2Stats.moves;
                    const randomMove = computerMoves[Math.floor(Math.random() * computerMoves.length)];
                    performAttack(randomMove, 2, false);
                }, 1500);
            }
        }
    };

    const attack = (move) => {
        const { turn, mode, isHost } = stateRef.current;

        // Online validation
        if (mode === 'online') {
            const myTurn = isHost ? 1 : 2;
            if (turn !== myTurn) return; // Not my turn
            performAttack(move, turn, true);
        } else {
            // Local or PvC
            performAttack(move, turn, false);
        }
    };


    const addLog = (message) => {
        setLogs(prev => [message, ...prev].slice(0, 5));
    };

    const restartGame = () => {
        setWinner(null);
        setLogs([]);
        setTurn(1);
        setPhase('battle');
        setRematchStatus('idle');

        if (player1) setP1Stats(initialStats(player1));
        if (player2) setP2Stats(initialStats(player2));
        addLog("Battle Restarted!");
    };

    const resetBattle = () => {
        setPhase('select');
        setPlayer1(null);
        setPlayer2(null);
        setP1Stats(null);
        setP2Stats(null);
        setTurn(1);
        setLogs([]);
        setWinner(null);
        setRematchStatus('idle');
        setMode('pvc');
        setIsConnected(false);
        setIsHost(false);
        setRoomId(null);

        if (connRef.current) {
            connRef.current.close();
            connRef.current = null;
        }

        if (peerRef.current) {
            peerRef.current.destroy();
            peerRef.current = null;
        }
    };

    const requestRematch = () => {
        if (mode === 'online') {
            sendData({ type: 'REMATCH_REQUEST' });
            setRematchStatus('requested');
            addLog("Rematch requested...");
        } else {
            restartGame();
        }
    };

    const acceptRematch = () => {
        if (mode === 'online') {
            sendData({ type: 'REMATCH_ACCEPT' });
            setRematchStatus('accepted');
            restartGame();
        }
    };

    const declineRematch = () => {
        if (mode === 'online') {
            sendData({ type: 'REMATCH_DECLINE' });
            setRematchStatus('declined');
            addLog("You declined the rematch.");
        }
    };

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
