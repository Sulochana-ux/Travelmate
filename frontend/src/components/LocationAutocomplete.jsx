import React, { useState, useEffect, useRef, useId } from 'react';
import { MapPin, Loader2 } from 'lucide-react';
import { placesService } from '../services/api';
import { destinations } from '../data/destinations';
import { useDestinationTranslation } from '../utils/destinationTranslations';
import './LocationAutocomplete.css';

const EXTRA_INDIAN_PLACES = [
  { name: 'Kanaka Durga Temple', city: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.5165, lon: 80.6062, category: 'Temples / Spiritual' },
  { name: 'Undavalli Caves', city: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.4975, lon: 80.5796, category: 'Heritage' },
  { name: 'Prakasam Barrage', city: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.5074, lon: 80.6053, category: 'Sightseeing' },
  { name: 'Gudivada', city: 'Gudivada', state: 'Andhra Pradesh', lat: 16.441, lon: 80.9926, category: 'City' },
  { name: 'Srikalahasti', city: 'Srikalahasti', state: 'Andhra Pradesh', lat: 13.7498, lon: 79.6983, category: 'Temples / Spiritual' },
  { name: 'Charminar', city: 'Hyderabad', state: 'Telangana', lat: 17.3616, lon: 78.4747, category: 'Heritage' },
  { name: 'RK Beach', city: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.714, lon: 83.324, category: 'Beaches' },
  { name: 'Bengaluru', city: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lon: 77.5946, category: 'City' },
  { name: 'Chennai', city: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lon: 80.2707, category: 'City' },
  { name: 'Delhi', city: 'Delhi', state: 'Delhi', lat: 28.6139, lon: 77.209, category: 'City' },
  { name: 'Mumbai', city: 'Mumbai', state: 'Maharashtra', lat: 19.076, lon: 72.8777, category: 'City' },
  { name: 'Kolkata', city: 'Kolkata', state: 'West Bengal', lat: 22.5726, lon: 88.3639, category: 'City' },
  { name: 'Kochi', city: 'Kochi', state: 'Kerala', lat: 9.9312, lon: 76.2673, category: 'City' },
  { name: 'Mysuru', city: 'Mysuru', state: 'Karnataka', lat: 12.2958, lon: 76.6394, category: 'Heritage' },
  { name: 'Simhachalam Temple', city: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.766, lon: 83.25, category: 'Temples / Spiritual' }
];

const getLocalFallbackSuggestions = (query) => {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const combined = [
    ...destinations.map((d) => ({
      placeId: `local-${d.id}`,
      name: d.name,
      city: d.name,
      state: d.state,
      secondary: `${d.state}, India`,
      displayName: `${d.name}, ${d.state}, India`,
      lat: d.lat,
      lon: d.lon,
      latitude: d.lat,
      longitude: d.lon,
      type: d.categories?.[0] || 'Destination'
    })),
    ...EXTRA_INDIAN_PLACES.map((p, i) => ({
      placeId: `local-extra-${i}`,
      name: p.name,
      city: p.city,
      state: p.state,
      secondary: `${p.city === p.name ? p.state : `${p.city}, ${p.state}`}, India`,
      displayName: `${p.name}, ${p.state}, India`,
      lat: p.lat,
      lon: p.lon,
      latitude: p.lat,
      longitude: p.lon,
      type: p.category
    }))
  ];

  const seen = new Set();
  return combined
    .filter((item) => {
      const key = item.name.toLowerCase();
      if (seen.has(key)) return false;
      const matches =
        key.includes(q) ||
        item.state.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q);
      if (matches) seen.add(key);
      return matches;
    })
    .slice(0, 6);
};

const LocationAutocomplete = ({
  id,
  name,
  value,
  onChange,
  onSelect,
  placeholder = 'e.g. Kanaka Durga Temple, Araku, Gudivada, Goa',
  className = '',
  autoFocus = false,
  required = false
}) => {
  const { getDestName } = useDestinationTranslation();
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const userEditedRef = useRef(false);
  const listboxId = useId();

  useEffect(() => {
    if (!userEditedRef.current) {
      return;
    }
    userEditedRef.current = false;

    const trimmed = value ? value.trim() : '';
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const results = await placesService.autocomplete(trimmed, controller.signal);
        const list = results && results.length > 0 ? results : getLocalFallbackSuggestions(trimmed);
        setSuggestions(list);
        setIsOpen(list.length > 0);
        setActiveIndex(-1);
      } catch (err) {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        const fallback = getLocalFallbackSuggestions(trimmed);
        setSuggestions(fallback);
        setIsOpen(fallback.length > 0);
      } finally {
        setIsLoading(false);
      }
    }, 260);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    userEditedRef.current = false;
    setIsOpen(false);
    setActiveIndex(-1);
    if (onSelect) {
      onSelect(item);
    } else if (onChange) {
      onChange(item.name || item.displayName);
    }
  };

  const handleKeyDown = (e) => {
    if (!isOpen || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      handleSelect(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className={`location-autocomplete-container ${className}`} ref={containerRef}>
      <div className="autocomplete-input-wrap">
        <input
          id={id}
          name={name}
          type="text"
          value={value}
          onChange={(e) => {
            const nextVal = e.target.value;
            userEditedRef.current = true;
            onChange(nextVal);
            if (nextVal.trim().length < 2) {
              setSuggestions([]);
              setIsOpen(false);
            }
          }}
          onFocus={() => {
            if (suggestions.length > 0 && value && value.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onBlur={() => {
            setTimeout(() => setIsOpen(false), 150);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          required={required}
          autoFocus={autoFocus}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={isOpen && suggestions.length > 0}
          aria-controls={listboxId}
          aria-activedescendant={activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined}
        />
        {isLoading && (
          <div className="autocomplete-loader" aria-hidden="true">
            <Loader2 size={16} className="spin-icon" />
          </div>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <ul id={listboxId} role="listbox" className="autocomplete-dropdown animate-fade-in">
          {suggestions.map((item, index) => (
            <li
              id={`${listboxId}-opt-${index}`}
              role="option"
              aria-selected={index === activeIndex}
              key={item.placeId || index}
              className={`autocomplete-item ${index === activeIndex ? 'active' : ''}`}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(item);
              }}
            >
              <div className="autocomplete-item-icon" aria-hidden="true">
                <MapPin size={16} />
              </div>
              <div className="autocomplete-item-text">
                <span className="item-name">
                  {getDestName(item.name)}
                </span>
                <span className="item-secondary">
                  {getDestName(item.name) !== item.name ? `${item.name} • ` : ''}
                  {item.secondary || item.displayName}
                </span>
              </div>
              {item.type && (
                <span className="item-type-tag">{item.type}</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default LocationAutocomplete;
