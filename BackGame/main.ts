import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from "http"
import { initializeSockets } from './src/sockets/socket.manager';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const rawServer = createServer(app)

initializeSockets(rawServer);

const PORT = process.env.PORT ?? 8080; 
rawServer.listen(PORT, () => {
  console.log(`Ya arranqué :P ${PORT}`);
});
