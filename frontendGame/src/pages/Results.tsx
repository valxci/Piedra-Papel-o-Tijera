import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';

export const Results = () => {
  const { gameResult, players, socket, handleRestartGame, handleLeaveRoom } = useGame();
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(3);
  const [showWinner, setShowWinner] = useState(false);

  useEffect(() => {
    if (!gameResult) navigate('/game');
  }, [gameResult, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setShowWinner(true);
    }
  }, [countdown]);

  const getResultText = () => {
    if (!gameResult) return "";
    if (gameResult.winner === "Empate") return "¡Empate!";
    if (gameResult.winner === socket?.id) return "¡Ganaste!";
    return "Perdiste";
  };

  if (!gameResult && showWinner) return null;

  return (
    <div className="flex flex-col items-center justify-center gap-8">
      {!showWinner ? (
        <h1 className="text-8xl font-black text-pink-600">{countdown}</h1>
      ) : (
        <div className="flex flex-col items-center gap-6 bg-white p-10 rounded-2xl border-4 border-yellow-300">
          <h2 className="text-4xl font-extrabold text-pink-600 uppercase">{getResultText()}</h2>
          
          <div className="flex gap-10 my-4">
            {gameResult && gameResult.moves && players.map((p: any) => {
              const move = gameResult.moves[p.id];
              const moveSpanish = move === 'rock' ? 'Piedra' : move === 'paper' ? 'Papel' : 'Tijera';
              return (
                <div key={p.id} className="text-center">
                  <p className="text-sm font-bold text-pink-400 mb-2 uppercase">{p.username}</p>
                  <p className="text-4xl">{move === 'rock' ? '🪨' : move === 'paper' ? '📄' : '✂️'}</p>
                  <p className="font-bold uppercase mt-2">{moveSpanish}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 w-full">
            <button onClick={handleRestartGame}>Jugar de nuevo</button>
            <button className="bg-yellow-400 text-pink-900 hover:bg-yellow-500" onClick={handleLeaveRoom}>Volver al inicio</button>
          </div>
        </div>
      )}
    </div>
  );
};
