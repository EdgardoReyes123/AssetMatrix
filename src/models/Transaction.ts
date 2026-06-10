import { Schema, model, Document, Types } from 'mongoose';

export interface ITransaction extends Document {
  userId: Types.ObjectId;   // Referencia al usuario que hace la operación
  assetId: Types.ObjectId;  // Referencia al activo comprado/vendido
  type: 'BUY' | 'SELL';     // Tipo de operación
  quantity: number;         // Cantidad de unidades (Ej: 0.5 BTC o 10 AAPL)
  priceAtTransaction: number; // Precio unitario en el momento exacto de la transacción
  totalCost: number;        // Cantidad * Precio
  date: Date;
}

const transactionSchema = new Schema<ITransaction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User', // Conecta directamente con el modelo de Usuarios
      required: [true, 'El ID del usuario es obligatorio'],
    },
    assetId: {
      type: Schema.Types.ObjectId,
      ref: 'Asset', // Conecta directamente con el modelo de Activos
      required: [true, 'El ID del activo es obligatorio'],
    },
    type: {
      type: String,
      required: [true, 'El tipo de transacción es obligatorio (BUY o SELL)'],
      enum: ['BUY', 'SELL'],
    },
    quantity: {
      type: Number,
      required: [true, 'La cantidad es obligatoria'],
      min: [0.000001, 'La cantidad debe ser mayor a cero'], // Soporta fracciones para criptos
    },
    priceAtTransaction: {
      type: Number,
      required: [true, 'El precio del activo es obligatorio'],
      min: [0, 'El precio no puede ser negativo'],
    },
    totalCost: {
      type: Number,
      required: [true, 'El costo total es obligatorio'],
    },
    date: {
      type: Date,
      default: Date.now, // Si no se pasa fecha, toma la hora exacta actual
    },
  },
  {
    timestamps: true,
  }
);

// Middleware de Mongoose: Antes de guardar, calcula automáticamente el costo total
transactionSchema.pre('validate', function (this: ITransaction) {
  if (this.quantity && this.priceAtTransaction) {
    this.totalCost = this.quantity * this.priceAtTransaction;
  }
});

export const Transaction = model<ITransaction>('Transaction', transactionSchema);