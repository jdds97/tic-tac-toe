import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://mongodb:27017/tic-tac-toe';

let connection: Promise<typeof mongoose> | null = null;

/** Conecta una sola vez. Si falla, la siguiente llamada vuelve a intentarlo. */
export function connectToDatabase(): Promise<typeof mongoose> {
  connection ??= mongoose.connect(MONGODB_URI, { bufferCommands: false }).catch((error) => {
    connection = null;
    throw error;
  });
  return connection;
}
