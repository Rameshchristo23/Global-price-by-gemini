import React, { useState, useMemo, useCallback } from 'react';
import { ProductPriceData } from './types';
import { fetchProductPrices } from './services/geminiService';
import { CountrySelector } from './components/CountrySelector';
import { CurrencyCard } from './components/CurrencyCard';
import { LoaderIcon, SearchIcon } from './components/icons';

const App: React.FC = () => {
  const [productName, setProductName] = useState<string>('1kg of Potatoes');
  const [searchedProductName, setSearchedProductName] = useState<string>('');
  const [productPrices, setProductPrices] = useState<ProductPriceData[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);

  const handleSearch = useCallback(async () => {
    if (!productName.trim()) {
      setError("Please enter a product to search for.");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      setHasSearched(true);
      setSearchedProductName(productName);
      const prices = await fetchProductPrices(productName);
      setProductPrices(prices);
      // Automatically select all returned countries on new search
      if (prices.length > 0) {
        setSelectedCountries(prices.map(p => p.countryCode));
      } else {
        setSelectedCountries([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setProductPrices([]);
    } finally {
      setLoading(false);
    }
  }, [productName]);

  const displayedPrices = useMemo(() => {
    return productPrices
      .filter((price) => selectedCountries.includes(price.countryCode))
      .sort((a, b) => a.countryName.localeCompare(b.countryName));
  }, [productPrices, selectedCountries]);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
            Global Product Price Finder
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Find the price of anything, anywhere in the world.
          </p>
        </header>

        <main>
          <div className="sticky top-0 z-20 bg-gray-900/80 backdrop-blur-sm py-6 mb-8">
            <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 items-end p-6 bg-gray-800/50 rounded-xl border border-gray-700">
              <div className="relative md:col-span-2">
                <label htmlFor="product-name" className="block text-sm font-medium text-gray-300 mb-2">
                  Product Name
                </label>
                <div className="relative flex items-center">
                  <input
                    id="product-name"
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !loading && handleSearch()}
                    placeholder="e.g., A cup of coffee, Big Mac..."
                    className="w-full pl-4 pr-28 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                   <button
                    onClick={handleSearch}
                    disabled={loading}
                    className="absolute right-2 flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-md font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-700 disabled:bg-gray-500 disabled:cursor-not-allowed"
                  >
                    <SearchIcon className="w-5 h-5 mr-2" />
                    {loading ? '...' : 'Search'}
                  </button>
                </div>
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Filter Countries
                </label>
                <CountrySelector
                  countries={productPrices}
                  selectedCountries={selectedCountries}
                  onChange={setSelectedCountries}
                  disabled={productPrices.length === 0 || loading}
                />
              </div>
            </div>
          </div>
          
          {loading && (
            <div className="flex flex-col items-center justify-center text-center p-10">
              <LoaderIcon className="w-12 h-12 text-blue-500" />
              <p className="mt-4 text-lg text-gray-400">Asking Gemini about "{productName}" prices...</p>
            </div>
          )}

          {error && (
            <div className="text-center p-10 bg-red-900/20 border border-red-500 rounded-lg max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-red-400">Error</h2>
              <p className="mt-2 text-red-300">{error}</p>
              <button
                onClick={handleSearch}
                className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
              >
                Retry Search
              </button>
            </div>
          )}

          {!loading && !error && hasSearched && displayedPrices.length === 0 && (
             <div className="text-center p-10">
                <h2 className="text-2xl font-bold text-gray-400">No Results Found</h2>
                <p className="mt-2 text-gray-500">Gemini couldn't find pricing information for "{searchedProductName}". Try being more specific, or check your country filter.</p>
             </div>
          )}

          {!loading && !error && !hasSearched && (
            <div className="text-center p-10">
              <h2 className="text-2xl font-bold text-gray-400">Ready to Explore Prices?</h2>
              <p className="mt-2 text-gray-500">Enter a product in the search bar above to begin.</p>
            </div>
          )}

          {!loading && !error && displayedPrices.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {displayedPrices.map((price) => (
                <CurrencyCard
                  key={price.countryCode}
                  productName={searchedProductName}
                  countryName={price.countryName}
                  countryCode={price.countryCode}
                  localPrice={price.localPrice}
                  priceInINR={price.priceInINR}
                  imageUrl={price.imageUrl}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
