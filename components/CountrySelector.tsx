
import React, { useState, useEffect, useRef } from 'react';
import { ProductPriceData } from '../types';
import { SearchIcon, ChevronDownIcon } from './icons';

interface CountrySelectorProps {
  countries: ProductPriceData[];
  selectedCountries: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  countries,
  selectedCountries,
  onChange,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [wrapperRef]);

  const toggleCountry = (countryCode: string) => {
    const newSelection = selectedCountries.includes(countryCode)
      ? selectedCountries.filter((code) => code !== countryCode)
      : [...selectedCountries, countryCode];
    onChange(newSelection);
  };

  const filteredCountries = countries.filter(
    (country) =>
      country.countryName.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a,b) => a.countryName.localeCompare(b.countryName));

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        disabled={disabled}
      >
        <span className="truncate">
          {selectedCountries.length > 0
            ? `${selectedCountries.length} countries selected`
            : 'Select countries'}
        </span>
        <ChevronDownIcon
          className={`w-5 h-5 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`}
        />
      </button>
      {isOpen && (
        <div className="absolute z-10 w-full mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-lg max-h-80 overflow-hidden flex flex-col">
          <div className="p-2 border-b border-gray-700 sticky top-0 bg-gray-800">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search country..."
                className="w-full py-2 pl-10 pr-4 bg-gray-700 text-white border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <ul className="flex-grow overflow-y-auto">
            {filteredCountries.length > 0 ? filteredCountries.map((country) => (
              <li
                key={country.countryCode}
                className="flex items-center px-4 py-3 text-white cursor-pointer hover:bg-gray-700 transition-colors"
                onClick={() => toggleCountry(country.countryCode)}
              >
                <input
                  type="checkbox"
                  checked={selectedCountries.includes(country.countryCode)}
                  readOnly
                  className="w-5 h-5 mr-4 bg-gray-600 border-gray-500 rounded text-blue-500 focus:ring-blue-500"
                />
                <img
                  src={`https://flagcdn.com/w20/${country.countryCode.toLowerCase()}.png`}
                  alt={`${country.countryName} flag`}
                  className="w-6 h-auto mr-3"
                />
                <div className="flex-1">
                  <span className="font-medium">{country.countryName}</span>
                </div>
              </li>
            )) : <li className="px-4 py-3 text-gray-400">No countries found.</li>}
          </ul>
        </div>
      )}
    </div>
  );
};
