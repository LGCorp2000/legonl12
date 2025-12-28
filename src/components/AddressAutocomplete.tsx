import { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Loader2, X, Search } from 'lucide-react';

interface AddressData {
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

interface AddressAutocompleteProps {
  value: string;
  onChange: (address: string) => void;
  onAddressSelect: (data: AddressData) => void;
  placeholder?: string;
  className?: string;
}

interface Suggestion {
  description: string;
  place_id: string;
  structured_formatting?: {
    main_text: string;
    secondary_text: string;
  };
}

declare global {
  interface Window {
    google?: {
      maps: {
        places: {
          AutocompleteService: new () => {
            getPlacePredictions: (
              request: { input: string; types: string[]; componentRestrictions: { country: string[] } },
              callback: (predictions: Suggestion[] | null, status: string) => void
            ) => void;
          };
          PlacesService: new (element: HTMLElement) => {
            getDetails: (
              request: { placeId: string; fields: string[] },
              callback: (place: any, status: string) => void
            ) => void;
          };
          PlacesServiceStatus: { OK: string };
        };
      };
    };
    initGooglePlaces?: () => void;
  }
}

const GOOGLE_PLACES_API_KEY = import.meta.env.VITE_GOOGLE_PLACES_API_KEY;

export function AddressAutocomplete({
  value,
  onChange,
  onAddressSelect,
  placeholder = 'Start typing your address...',
  className = '',
}: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoaded, setGoogleLoaded] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isFocused, setIsFocused] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const autocompleteService = useRef<any>(null);
  const placesService = useRef<any>(null);
  const debounceTimer = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!GOOGLE_PLACES_API_KEY) return;

    if (window.google?.maps?.places) {
      setGoogleLoaded(true);
      initServices();
      return;
    }

    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) return;

    window.initGooglePlaces = () => {
      setGoogleLoaded(true);
      initServices();
    };

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_PLACES_API_KEY}&libraries=places&callback=initGooglePlaces`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);

    return () => {
      delete window.initGooglePlaces;
    };
  }, []);

  const initServices = () => {
    if (window.google?.maps?.places) {
      autocompleteService.current = new window.google.maps.places.AutocompleteService();
      const dummyElement = document.createElement('div');
      placesService.current = new window.google.maps.places.PlacesService(dummyElement);
    }
  };

  const searchAddresses = useCallback((input: string) => {
    if (!input || input.length < 3) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    if (googleLoaded && autocompleteService.current) {
      setLoading(true);
      autocompleteService.current.getPlacePredictions(
        {
          input,
          types: ['address'],
          componentRestrictions: { country: ['de', 'nl', 'be', 'at', 'fr', 'es', 'it'] },
        },
        (predictions: Suggestion[] | null, status: string) => {
          setLoading(false);
          if (status === window.google?.maps.places.PlacesServiceStatus.OK && predictions) {
            setSuggestions(predictions);
            setIsOpen(true);
          } else {
            setSuggestions([]);
          }
        }
      );
    }
  }, [googleLoaded]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
    setSelectedIndex(-1);

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      searchAddresses(newValue);
    }, 300);
  };

  const handleSuggestionClick = (suggestion: Suggestion) => {
    if (googleLoaded && placesService.current) {
      placesService.current.getDetails(
        {
          placeId: suggestion.place_id,
          fields: ['address_components', 'formatted_address'],
        },
        (place: any, status: string) => {
          if (status === window.google?.maps.places.PlacesServiceStatus.OK && place) {
            const addressData: AddressData = {
              address: '',
              city: '',
              postalCode: '',
              country: '',
            };

            let streetNumber = '';
            let route = '';

            place.address_components?.forEach((component: any) => {
              const types = component.types;
              if (types.includes('street_number')) {
                streetNumber = component.long_name;
              }
              if (types.includes('route')) {
                route = component.long_name;
              }
              if (types.includes('locality') || types.includes('postal_town')) {
                addressData.city = component.long_name;
              }
              if (types.includes('postal_code')) {
                addressData.postalCode = component.long_name;
              }
              if (types.includes('country')) {
                addressData.country = component.long_name;
              }
            });

            addressData.address = streetNumber ? `${route} ${streetNumber}` : route;

            onChange(addressData.address);
            onAddressSelect(addressData);
          }
        }
      );
    } else {
      onChange(suggestion.description);
      onAddressSelect({
        address: suggestion.description,
        city: '',
        postalCode: '',
        country: '',
      });
    }

    setSuggestions([]);
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : suggestions.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSuggestionClick(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleClear = () => {
    onChange('');
    setSuggestions([]);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative">
      <div className="relative">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none">
          {loading ? (
            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
          ) : (
            <MapPin className={`w-5 h-5 transition-colors duration-200 ${isFocused ? 'text-red-500' : 'text-gray-400'}`} />
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setIsFocused(true);
            if (suggestions.length > 0) setIsOpen(true);
          }}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className={`w-full pl-12 pr-10 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200 ${className}`}
          autoComplete="off"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden animate-fade-in"
        >
          <div className="p-2 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Search className="w-3 h-3" />
              <span>{suggestions.length} suggestions found</span>
            </div>
          </div>
          <ul className="max-h-64 overflow-y-auto">
            {suggestions.map((suggestion, index) => (
              <li key={suggestion.place_id}>
                <button
                  type="button"
                  onClick={() => handleSuggestionClick(suggestion)}
                  className={`w-full px-4 py-3 text-left transition-colors duration-150 flex items-start gap-3 ${
                    index === selectedIndex
                      ? 'bg-red-50 text-red-900'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <MapPin className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                    index === selectedIndex ? 'text-red-500' : 'text-gray-400'
                  }`} />
                  <div className="min-w-0">
                    {suggestion.structured_formatting ? (
                      <>
                        <span className="font-medium text-gray-900 block truncate">
                          {suggestion.structured_formatting.main_text}
                        </span>
                        <span className="text-sm text-gray-500 block truncate">
                          {suggestion.structured_formatting.secondary_text}
                        </span>
                      </>
                    ) : (
                      <span className="text-gray-900 block truncate">
                        {suggestion.description}
                      </span>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
          {googleLoaded && (
            <div className="p-2 border-t border-gray-100 bg-gray-50 flex items-center justify-end">
              <img
                src="https://developers.google.com/static/maps/documentation/images/powered_by_google_on_white.png"
                alt="Powered by Google"
                className="h-4"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
