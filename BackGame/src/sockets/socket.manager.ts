import { Server as HttpServer } from 'http';
import { Server as Socketio } from 'socket.io';

let rooms: any[] = [];

const calculateWinner = (p1: any, p2: any) => {
    if (p1.move === p2.move) return "Empate";
    if (
        (p1.move === "rock" && p2.move === "scissors") ||
        (p1.move === "paper" && p2.move === "rock") ||
        (p1.move === "scissors" && p2.move === "paper")
    ) return p1.id;
    return p2.id;
};

export const initializeSockets = (rawServer: HttpServer) => {
    const io = new Socketio(rawServer, {
        path: "/real-time",
        cors: { origin: "*" }
    });

    function removePlayerFromAllRooms(playerId: string) {
        const ghostRoomIds: string[] = [];
        for (let i = rooms.length - 1; i >= 0; i--) {
            const room = rooms[i];
            if (!room) continue;

            const wasInRoom = room.players.some((p: any) => p.id === playerId);
            if (!wasInRoom) continue;

            room.players = room.players.filter((p: any) => p.id !== playerId);
            ghostRoomIds.push(room.id);

            if (room.players.length === 0) {
                rooms.splice(i, 1);
            } else {
                io.to(room.id).emit("room-updated", room);
            }
        }
        if (ghostRoomIds.length > 0) {
            io.emit("rooms-updated", rooms);
        }
        return ghostRoomIds;
    }

    io.on("connection", (socket) => {
        io.emit("rooms-updated", rooms);

        socket.on("create-room", ({ roomId, username }) => {
            removePlayerFromAllRooms(socket.id);
            if (rooms.find(r => r.id === roomId)) return socket.emit("error", { message: "La sala ya existe" });

            const newRoom = {
                id: roomId,
                players: [{ id: socket.id, username, move: null }]
            };
            rooms.push(newRoom);
            socket.join(roomId);
            io.emit("rooms-updated", rooms);
            io.to(roomId).emit("player-joined", newRoom);
            socket.emit("room-created", { roomId });
        });

        socket.on("join-room", ({ roomId, username }) => {
            removePlayerFromAllRooms(socket.id);
            const room = rooms.find(r => r.id === roomId);
            
            if (!room) return socket.emit("error", { message: "Sala no encontrada" });
            if (room.players.length >= 2) return socket.emit("error", { message: "Sala llena" });

            room.players.push({ id: socket.id, username, move: null });
            socket.join(roomId);
            io.emit("rooms-updated", rooms);
            io.to(roomId).emit("player-joined", room);
        });

        socket.on("make-move", ({ roomId, move }) => {
            const room = rooms.find(r => r.id === roomId);
            if (!room || room.players.length < 2) return;

            const player = room.players.find((p: any) => p.id === socket.id);
            if (!player || player.move) return;

            player.move = move;
            io.to(roomId).emit("room-updated", room);

            if (room.players[0].move && room.players[1].move) {
                const winnerId = calculateWinner(room.players[0], room.players[1]);
                io.to(roomId).emit("game-finished", {
                    winner: winnerId,
                    moves: {
                        [room.players[0].id]: room.players[0].move,
                        [room.players[1].id]: room.players[1].move
                    }
                });
            }
        });

        socket.on("restart-game", (roomId) => {
            const room = rooms.find(r => r.id === roomId);
            if (room) {
                room.players.forEach((p: any) => p.move = null);
                io.to(roomId).emit("game-restarted", room);
            }
        });

        socket.on("disconnect", () => {
            removePlayerFromAllRooms(socket.id);
        });
    });
};
