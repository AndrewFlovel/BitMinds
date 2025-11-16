import React, { useState, useMemo, useEffect, useRef } from 'react';

interface InfluencerSearchProps {
  allInfluencers: string[];
  selectedInfluencer: string;
  onSelectInfluencer: (name: string) => void;
}

const InfluencerSearch: React.FC<InfluencerSearchProps> = ({
  allInfluencers,
  selectedInfluencer,
  onSelectInfluencer,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Sync the input field with the selected influencer from the parent
    setInputValue(selectedInfluencer === 'All' ? '' : selectedInfluencer);
  }, [selectedInfluencer]);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    if (value === '') {
      onSelectInfluencer('All'); // Clear selection if input is manually cleared
    }
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (influencerName: string) => {
    onSelectInfluencer(influencerName);
    setShowSuggestions(false);
  };
  
  const handleClear = () => {
      onSelectInfluencer('All');
  };

  const filteredSuggestions = useMemo(() => {
    if (!inputValue) return [];
    // Don't show suggestions if the input exactly matches a selected influencer
    if (inputValue === selectedInfluencer) return [];

    return allInfluencers.filter(
      (influencer) =>
        influencer !== 'All' &&
        influencer.toLowerCase().includes(inputValue.toLowerCase())
    );
  }, [inputValue, allInfluencers, selectedInfluencer]);

  return (
    <div className="relative" ref={searchContainerRef}>
      <label htmlFor="influencer-search" className="block text-[0.9rem] font-medium text-text-secondary mb-1">
        Buscar Influencer
      </label>
      <div className="relative">
        <input
          id="influencer-search"
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => setShowSuggestions(true)}
          placeholder="Buscar influencer..."
          className="block w-full pl-3 pr-10 py-2 text-base border-gray-200 focus:outline-none focus:ring-brand-primary focus:border-brand-primary rounded-md shadow-sm bg-surface"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={showSuggestions && filteredSuggestions.length > 0}
        />
        {inputValue && (
           <button 
             onClick={handleClear} 
             className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
             aria-label="Clear search"
           >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
           </button>
        )}
      </div>

      {showSuggestions && filteredSuggestions.length > 0 && (
        <ul className="absolute z-10 w-full mt-1 bg-surface border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto" role="listbox">
          {filteredSuggestions.map((influencer) => (
            <li
              key={influencer}
              onClick={() => handleSuggestionClick(influencer)}
              className="px-4 py-2 text-sm text-text-primary cursor-pointer hover:bg-brand-primary/10"
              role="option"
              aria-selected={false}
            >
              {influencer}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default InfluencerSearch;