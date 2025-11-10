import React from 'react';

interface ProductPriceCardProps {
  productName: string;
  countryName: string;
  countryCode: string;
  localPrice: string;
  priceInINR: number;
  imageUrl: string;
}

export const CurrencyCard: React.FC<ProductPriceCardProps> = ({
  productName,
  countryName,
  countryCode,
  localPrice,
  priceInINR,
  imageUrl,
}) => {
  const formattedInrValue = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(priceInINR);

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300 flex flex-col border border-gray-700">
      <div className="relative">
        <img
          src={imageUrl}
          alt={productName}
          className="w-full h-48 object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.onerror = null; // prevent infinite loop
            target.src = `https://via.placeholder.com/400x300?text=${encodeURIComponent(productName)}`;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-800 to-transparent"></div>
        <div className="absolute bottom-0 left-0 p-4">
          <h3 className="text-xl font-bold text-white shadow-md truncate" title={productName}>
            {productName}
          </h3>
        </div>
      </div>

      <div className="p-4 flex-grow flex flex-col justify-between">
        <div className="flex items-center mb-4">
          <img
            src={`https://flagcdn.com/w20/${countryCode.toLowerCase()}.png`}
            alt={`${countryName} flag`}
            className="w-6 h-auto mr-3 rounded-sm"
          />
          <p className="text-md text-gray-300 font-semibold">{countryName}</p>
        </div>

        <div className="text-center bg-gray-900/50 p-3 rounded-lg">
          <p className="text-xs text-gray-400 uppercase tracking-wider">Yesterday's Price (Approx.)</p>
          <p className="text-3xl lg:text-4xl font-mono font-bold text-cyan-400 tracking-wider break-words mt-1">
            {formattedInrValue}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            (Local: {localPrice})
          </p>
        </div>
      </div>
    </div>
  );
};
