import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

export const Game = () => {
  const { currentRoomId, players, socket, handleMakeMove, myMove, gameResult, handleLeaveRoom } = useGame();
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentRoomId) navigate('/');
  }, [currentRoomId, navigate]);

  useEffect(() => {
    if (gameResult) navigate('/result');
  }, [gameResult, navigate]);

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex justify-between w-full max-w-md items-center">
        <h1 className="text-2xl font-bold">Sala: {currentRoomId}</h1>
        <button className="bg-red-500 hover:bg-red-600 text-sm" onClick={handleLeaveRoom}>Salir</button>
      </div>

      <div className="w-full max-w-md bg-white p-6 rounded-xl border border-pink-200">
        <h3 className="font-bold mb-4">Jugadores:</h3>
        <ul className="space-y-2">
          {players.map((p: any) => (
            <li key={p.id} className="flex justify-between p-2 bg-pink-50 rounded">
              <span>{p.username} {p.id === socket?.id ? '(Tú)' : ''}</span>
              <span className="font-bold text-pink-500">
                {p.move ? 'Listo ✅' : 'Pensando...'}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="w-full max-w-md">
        {players.length < 2 ? (
          <p className="text-center italic text-pink-400">Esperando oponente...</p>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <h4 className="font-bold">Elige tu jugada:</h4>
            <div className="flex gap-4">
              <button disabled={!!myMove} onClick={() => handleMakeMove('rock')}>🪨 Piedra</button>
              <button className="bg-yellow-400 text-pink-900 hover:bg-yellow-500" disabled={!!myMove} onClick={() => handleMakeMove('paper')}>📄 Papel</button>
              <button disabled={!!myMove} onClick={() => handleMakeMove('scissors')}>✂️ Tijera</button>
            </div>
            {myMove && <p className="text-pink-600 font-bold">Elegiste: {myMove}</p>}
          </div>
        )}
      </div>
    </div>
  );
};
