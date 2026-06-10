import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error('❌ La variable de entorno MONGODB_URI no está definida en el archivo .env');
    }

    const conn = await mongoose.connect(mongoURI);
    console.log(`🍃 MongoDB Conectado: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Error al conectar a MongoDB: ${(error as Error).message}`);
    process.exit(1); // Detiene la app si la base de datos se cae, para evitar errores en cascada
  }
};