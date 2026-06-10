import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { connectDB } from './config/db.js'; // <- RECUERDA: Usar .js al final por la configuración de TypeScript

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Conectar a la Base de Datos antes de activar los middlewares
connectDB();

app.use(cors());
app.use(express.json());

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', message: 'AssetMatrix API corriendo con TypeScript' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor listo en http://localhost:${PORT}`);
});