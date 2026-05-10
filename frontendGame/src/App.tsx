import { createContext, useContext, useState, useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { io, Socket } from 'socket.io-client';
import router from './router/Router';

interface GameContextType {
  socket: Socket | null;
  username: string;
  setUsername: (name: string) => void;
  currentRoomId: string;
  players: any[];
  availableRooms: any[];
  error: string;
  myMove: string | null;
  gameResult: any | null;
  handleCreateRoom: (roomId: string) => void;
  handleJoinRoom: (roomId: string) => void;
  handleMakeMove: (move: string) => void;
  handleRestartGame: () => void;
  handleLeaveRoom: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame debe usarse dentro de App');
  return context;
};

function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [username, setUsername] = useState('');
  const [currentRoomId, setCurrentRoomId] = useState('');
  const [players, setPlayers] = useState<any[]>([]);
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [error, setError] = useState('');
  
  const [myMove, setMyMove] = useState<string | null>(null);
  const [gameResult, setGameResult] = useState<any | null>(null);

  useEffect(() => {
    const newSocket = io('http://localhost:8080', {
      path: '/real-time'
    });
    setSocket(newSocket);

    newSocket.on('room-created', (data: any) => {
      setCurrentRoomId(data.roomId);
      setError('');
    });

    newSocket.on('player-joined', (room: any) => {
      setCurrentRoomId(room.id);
      setPlayers(room.players);
    });

    newSocket.on('room-updated', (room: any) => {
      setPlayers(room.players);
    });

    newSocket.on('rooms-updated', (rooms: any[]) => {
      setAvailableRooms(rooms);
    });

    newSocket.on('game-finished', (data: any) => {
      setGameResult(data);
    });

    newSocket.on('game-restarted', (room: any) => {
      setPlayers(room.players);
      setMyMove(null);
      setGameResult(null);
    });

    newSocket.on('error', (data: any) => setError(data.message));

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
      <RouterProvider router={router} />
    </GameContext.Provider>
  );
}

export default App;
