import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';

export type Choice = "rock" | "paper" | "scissors";

export type Player = {
    id: string;
    username: string;
    move: Choice | null;
}

export type Room = {
    id: string;
    players: Player[];
}

export type GameResult = {
    winner: string;
    moves: Record<string, Choice>;
}

interface GameContextType {
  socket: Socket | null;
  username: string;
  setUsername: (name: string) => void;
  currentRoomId: string;
  players: any[];
  availableRooms: any[];
  error: string;
  myMove: string | null;
  gameResult: GameResult | null;
  handleCreateRoom: (roomId: string) => void;
  handleJoinRoom: (roomId: string) => void;
  handleMakeMove: (move: string) => void;
  handleRestartGame: () => void;
  handleLeaveRoom: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame debe usarse dentro de GameProvider');
  return context;
};

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [username, setUsername] = useState('');
  const [currentRoomId, setCurrentRoomId] = useState('');
  const [players, setPlayers] = useState<any[]>([]);
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [myMove, setMyMove] = useState<string | null>(null);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);

  useEffect(() => {
    const newSocket = io('http://localhost:8080', {
      path: '/real-time'
    });
    setSocket(newSocket);

    newSocket.on('room-created', (data: { roomId: string }) => {
      setCurrentRoomId(data.roomId);
      setError('');
    });

    newSocket.on('player-joined', (room: Room) => {
      setCurrentRoomId(room.id);
      setPlayers(room.players);
    });

    newSocket.on('room-updated', (room: Room) => {
      setPlayers(room.players);
    });

    newSocket.on('rooms-updated', (rooms: any[]) => {
      setAvailableRooms(rooms);
    });

    newSocket.on('game-finished', (data: GameResult) => {
      setGameResult(data);
    });

    newSocket.on('game-restarted', (room: Room) => {
      setPlayers(room.players);
      setMyMove(null);
      setGameResult(null);
    });

    newSocket.on('error', (data: { message: string }) => setError(data.message));

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const handleCreateRoom = (roomId: string) => {
    if (socket && username && roomId) {
      setError('');
      socket.emit('create-room', { roomId, username });
    }
  };

  const handleJoinRoom = (roomId: string) => {
    if (socket && username && roomId) {
      setError('');
      socket.emit('join-room', { roomId, username });
    }
  };

  const handleMakeMove = (move: string) => {
    if (socket && currentRoomId && !myMove) {
      setMyMove(move);
      socket.emit('make-move', { roomId: currentRoomId, move });
    }
  };

  const handleRestartGame = () => {
    if (socket && currentRoomId) {
      socket.emit('restart-game', currentRoomId);
    }
  };

  const handleLeaveRoom = () => {
    setCurrentRoomId('');
    setMyMove(null);
    setGameResult(null);
    setError('');
    window.location.href = '/';
  };

  return (
    <GameContext.Provider value={{ 
      socket, username, setUsername, currentRoomId, players, availableRooms, error, 
      myMove, gameResult,
      handleCreateRoom, handleJoinRoom, handleMakeMove, handleRestartGame, handleLeaveRoom 
    }}>
      {children}
    </GameContext.Provider>
  );
};
