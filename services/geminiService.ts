import { GoogleGenAI, Type } from "@google/genai";
import { ProductPriceData } from '../types';

export const fetchProductPrices = async (product: string): Promise<ProductPriceData[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find the most recent average price of a "${product}" in major world countries, making sure to always include India. For each country, provide the country name, 2-letter ISO country code, the price in local currency (as a formatted string), the price converted to Indian Rupees (INR) as a number, and a publicly accessible, royalty-free image URL for the product.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              countryName: {
                type: Type.STRING,
                description: 'The name of the country.',
              },
              countryCode: {
                type: Type.STRING,
                description: '2-letter ISO 3166-1 alpha-2 country code.',
              },
              localPrice: {
                type: Type.STRING,
                description: 'The average price of the product in the local currency, formatted as a string (e.g., "$10.99", "€9.50").',
              },
              priceInINR: {
                type: Type.NUMBER,
                description: 'The price of the product converted to Indian Rupees (INR).',
              },
              imageUrl: {
                type: Type.STRING,
                description: 'A publicly accessible, royalty-free image URL for the product.',
              },
            },
            required: ['countryName', 'countryCode', 'localPrice', 'priceInINR', 'imageUrl'],
          },
        },
      },
    });

    const jsonText = response.text.trim();
    const data = JSON.parse(jsonText);
    
    // Ensure all items have a valid imageUrl, provide a placeholder if not
    return (data as ProductPriceData[]).map(item => ({
      ...item,
      imageUrl: item.imageUrl || `https://via.placeholder.com/400x300?text=${encodeURIComponent(product)}`
    }));
  } catch (error) {
    console.error("Error fetching product prices:", error);
    throw new Error("Failed to fetch product prices from Gemini API.");
  }
};
