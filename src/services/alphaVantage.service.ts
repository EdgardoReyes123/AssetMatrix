import axios from 'axios';

export const getStockPrice = async (symbol: string): Promise<number> => {
  try {
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
    
    if (!apiKey || apiKey === 'tu_llave_de_alpha_vantage') {
      throw new Error('La API Key de Alpha Vantage no está configurada en el archivo .env');
    }

    // Pasamos el símbolo a mayúsculas porque la bolsa opera así (ej: 'aapl' -> 'AAPL')
    const formattedSymbol = symbol.toUpperCase();

    // Llamamos a la función GLOBAL_QUOTE de Alpha Vantage para obtener el precio actual
    const response = await axios.get(
      `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${formattedSymbol}&apikey=${apiKey}`
    );

    // Alpha Vantage devuelve los datos envueltos en un objeto llamado "Global Quote"
    const data = response.data['Global Quote'];

    // Validamos que el activo exista y que la API nos devuelva el precio de cierre ("05. price")
    if (!data || !data['05. price']) {
      throw new Error(`No se encontró el precio o se superó el límite de la API para el símbolo: ${formattedSymbol}`);
    }

    // Convertimos el string numérico que devuelve la API (ej: "180.2500") a un número real en TypeScript
    return parseFloat(data['05. price']);
  } catch (error) {
    console.error(`❌ Error en AlphaVantageService: ${(error as Error).message}`);
    throw new Error('Error al obtener el precio de la acción');
  }
};