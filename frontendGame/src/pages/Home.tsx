import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

export const Home = () => {
  const {
    username, setUsername, handleCreateRoom, handleJoinRoom,
    currentRoomId, error, availableRooms
  } = useGame();

  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState('');
  const [roomIdInput, setRoomIdInput] = useState('');

  useEffect(() => {
    if (currentRoomId) {
      navigate('/game');
    }
  }, [currentRoomId, navigate]);

  return (
    <div className="flex flex-col items-center gap-6">
      <h1 className="text-3xl font-extrabold text-pink-600">Piedra, Papel o Tijera</h1>

      {step === 0 && (
        <div className="flex flex-col gap-3">
          <input
            placeholder="Tu nombre"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button onClick={() => username.trim() && setStep(1)}>Continuar</button>
        </div>
      )}

      {step === 1 && (
        <div className="flex gap-4">
          <button onClick={() => { setMode('create'); setStep(2); }}>Crear Sala</button>
          <button className="bg-yellow-400 text-pink-900 hover:bg-yellow-500" onClick={() => { setMode('join'); setStep(2); }}>Unirse a Sala</button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          {mode === 'create' ? (
            <div className="flex flex-col gap-3">
              <input
                placeholder="Nombre de la sala"
                value={roomIdInput}
                onChange={(e) => setRoomIdInput(e.target.value)}
              />
              <button onClick={() => handleCreateRoom(roomIdInput)}>Crear</button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <input
                  placeholder="ID de sala"
                  value={roomIdInput}
                  onChange={(e) => setRoomIdInput(e.target.value)}
                />
                <button className="bg-yellow-400 text-pink-900 hover:bg-yellow-500" onClick={() => handleJoinRoom(roomIdInput)}>Unirse</button>
              </div>

              <div className="mt-4">
                <h4 className="font-bold mb-2">Salas Disponibles:</h4>
                {availableRooms.map((room) => (
                  <div key={room.id} className="bg-white p-3 rounded mb-2 flex justify-between items-center border border-pink-200">
                    <span>{room.id} ({room.players.length}/2)</span>
                    <button className="py-1 px-3 text-sm" onClick={() => handleJoinRoom(room.id)}>Entrar</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-red-600 font-bold">{error}</p>}
    </div>
  );
};
