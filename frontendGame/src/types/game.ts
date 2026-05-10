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
