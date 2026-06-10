import axios from 'axios';

export const getCryptoPrice = async (coinId: string): Promise<number> => {
  try {
    // Convertimos el id a minúsculas porque CoinGecko los usa así (ej: 'bitcoin', 'ethereum')
    const id = coinId.toLowerCase();
    
    // Hacemos la petición a la API pública de CoinGecko
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`
    );

    // Validamos que la API nos haya devuelto el dato esperado
    if (!response.data[id] || response.data[id].usd === undefined) {
      throw new Error(`No se pudo encontrar el precio para el activo: ${coinId}`);
    }

    // Retornamos el precio en dólares
    return response.data[id].usd;
  } catch (error) {
    console.error(`❌ Error en CoinGeckoService: ${(error as Error).message}`);
    throw new Error('Error al obtener el precio de la criptomoneda');
  }
};