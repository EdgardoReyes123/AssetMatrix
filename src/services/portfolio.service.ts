import { Transaction, ITransaction } from '../models/Transaction.js';
import { Asset } from '../models/Asset.js';
import { getStockPrice } from './alphaVantage.service.js';
import { getCryptoPrice } from './coinGecko.service.js';
import { Types } from 'mongoose';

// Definimos la estructura de cómo se verá cada activo dentro del resumen del portafolio
interface IPortfolioItem {
  symbol: string;
  name: string;
  type: 'STOCK' | 'CRYPTO';
  quantity: number;
  averageBuyPrice: number;
  totalInvested: number;
  currentPrice: number;
  currentValue: number;
  profitOrLoss: number;
  profitOrLossPercentage: number;
}

export const getUserPortfolio = async (userId: string) => {
  try {
    const userObjectId = new Types.ObjectId(userId);

    // 1. Buscamos todas las transacciones del usuario y traemos los datos del Activo asociado
    const transactions = await Transaction.find({ userId: userObjectId }).populate('assetId');

    if (transactions.length === 0) {
      return { totalValue: 0, totalInvested: 0, totalProfitOrLoss: 0, totalProfitOrLossPercentage: 0, assets: [] };
    }

    // 2. Agrupamos las transacciones por activo para consolidar cantidades y costos
    const assetMap: { [key: string]: { asset: any; quantity: number; totalCost: number } } = {};

    transactions.forEach((tx: any) => {
      const asset = tx.assetId as any; // Cast para leer campos poblados
      if (!asset) return;

      const assetIdStr = asset._id.toString();

      if (!assetMap[assetIdStr]) {
        assetMap[assetIdStr] = { asset, quantity: 0, totalCost: 0 };
      }

      if (tx.type === 'BUY') {
        assetMap[assetIdStr].quantity += tx.quantity;
        assetMap[assetIdStr].totalCost += tx.totalCost;
      } else if (tx.type === 'SELL') {
        assetMap[assetIdStr].quantity -= tx.quantity;
      }
    });

    // 3. Procesamos cada activo en paralelo para buscar su precio actual en internet
    const portfolioItems: IPortfolioItem[] = await Promise.all(
      Object.values(assetMap)
        .filter((item) => item.quantity > 0) // Solo activos que el usuario posea actualmente
        .map(async (item) => {
          const { asset, quantity, totalCost } = item;
          let currentPrice = 0;

          try {
            if (asset.type === 'STOCK') {
              currentPrice = await getStockPrice(asset.symbol);
            } else if (asset.type === 'CRYPTO') {
              currentPrice = await getCryptoPrice(asset.name);
            }
          } catch (apiError) {
            console.warn(`⚠️ No se pudo actualizar el precio en vivo para ${asset.symbol}`);
          }

          const averageBuyPrice = quantity > 0 ? totalCost / quantity : 0;
          const currentValue = quantity * currentPrice;
          const profitOrLoss = currentValue - totalCost;
          const profitOrLossPercentage = totalCost > 0 ? (profitOrLoss / totalCost) * 100 : 0;

          return {
            symbol: asset.symbol,
            name: asset.name,
            type: asset.type,
            quantity,
            averageBuyPrice,
            totalInvested: totalCost,
            currentPrice,
            currentValue,
            profitOrLoss,
            profitOrLossPercentage,
          };
        })
    );

    // 4. Calculamos los totales globales del portafolio completo
    let totalValue = 0;
    let totalInvested = 0;

    portfolioItems.forEach((item) => {
      totalValue += item.currentValue;
      totalInvested += item.totalInvested;
    });

    const totalProfitOrLoss = totalValue - totalInvested;
    const totalProfitOrLossPercentage = totalInvested > 0 ? (totalProfitOrLoss / totalInvested) * 100 : 0;

    return {
      totalValue,
      totalInvested,
      totalProfitOrLoss,
      totalProfitOrLossPercentage,
      assets: portfolioItems,
    };
  } catch (error) {
    console.error(`❌ Error en PortfolioService: ${(error as Error).message}`);
    throw new Error('Error al generar el portafolio del usuario');
  }
};