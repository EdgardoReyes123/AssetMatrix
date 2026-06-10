import { Schema, model, Document } from 'mongoose';

// 1. Definimos la Interfaz en TypeScript para tener autocompletado y seguridad de tipos
export interface IAsset extends Document {
  symbol: string;       // Ej: 'AAPL', 'BTC'
  name: string;         // Ej: 'Apple Inc.', 'Bitcoin'
  type: 'STOCK' | 'CRYPTO'; // Solo permitimos estos dos tipos de activos
  createdAt: Date;
  updatedAt: Date;
}

// 2. Definimos el Esquema de Mongoose (lo que MongoDB usará para validar los datos en la nube)
const assetSchema = new Schema<IAsset>(
  {
    symbol: {
      type: String,
      required: [true, 'El símbolo del activo es obligatorio'],
      unique: true, // No podemos tener dos activos con el mismo símbolo (Ej: No dos 'BTC')
      trim: true,
      uppercase: true, // Siempre se guardará en mayúsculas
    },
    name: {
      type: String,
      required: [true, 'El nombre del activo es obligatorio'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'El tipo de activo es obligatorio (STOCK o CRYPTO)'],
      enum: {
        values: ['STOCK', 'CRYPTO'],
        message: '{VALUE} no es un tipo de activo válido (Debe ser STOCK o CRYPTO)',
      },
    },
  },
  {
    timestamps: true, // Esto crea automáticamente los campos 'createdAt' y 'updatedAt'
  }
);

// 3. Exportamos el modelo final
export const Asset = model<IAsset>('Asset', assetSchema);