import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string; // Nunca guardamos la contraseña en texto plano
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'El correo electrónico es obligatorio'],
      unique: true, // No pueden existir dos usuarios con el mismo correo
      trim: true,
      lowercase: true, // Siempre se guarda en minúsculas para evitar duplicados por mayúsculas
    },
    passwordHash: {
      type: String,
      required: [true, 'La contraseña es obligatoria'],
    },
  },
  {
    timestamps: true,
  }
);

export const User = model<IUser>('User', userSchema);