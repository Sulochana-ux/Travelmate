import React, { useState, useEffect } from 'react';
import { MapPin, Sparkles, Loader2, Map, CheckCircle2, Compass, AlertCircle, RefreshCw } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDestinationTranslation } from '../utils/destinationTranslations';
import { destinations } from '../data/destinations';
import { placesService } from '../services/api';
import LocationAutocomplete from '../components/LocationAutocomplete';
import PlaceMapModal from '../components/PlaceMapModal';
import SafeImage from '../components/common/SafeImage';
import './Explore.css';

const ALL_CATEGORIES = [
  'All', 'Spiritual', 'Heritage', 'Nature', 'Beaches',
  'Adventure', 'Food', 'Wildlife', 'Mountains', 'Museums', 'Shopping'
];

const parseExploreParams = (search) => {
  const params = new URLSearchParams(search);
  const categoryParam = params.get('category');
  const destParam = params.get('dest') || 'Vijayawada';
  const matchedCat = categoryParam
    ? ALL_CATEGORIES.find((c) => c.toLowerCase() === categoryParam.toLowerCase()) || 'All'
    : 'All';
  return { matchedCat, destParam };
};

const ExploreContent = ({ initialFilter, initialDestination }) => {
  const { getDestName, getDestState } = useDestinationTranslation();
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [targetDestination, setTargetDestination] = useState(initialDestination);
  const [debouncedDestination, setDebouncedDestination] = useState(initialDestination);
  const [dynamicPlaces, setDynamicPlaces] = useState([]);
  const [isLoadingDynamic, setIsLoadingDynamic] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [retryToken, setRetryToken] = useState(0);
  const [mapModalPlace, setMapModalPlace] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedDestination(targetDestination);
    }, 350);
    return () => clearTimeout(timer);
  }, [targetDestination]);

  useEffect(() => {
    if (activeFilter === 'All') {
      return;
    }

    const dest = debouncedDestination.trim() || 'Vijayawada';
    const controller = new AbortController();

    const fetchCategoryPlaces = async () => {
      setIsLoadingDynamic(true);
      setFetchError('');
      try {
        const results = await placesService.getByCategory(dest, activeFilter, controller.signal);
        setDynamicPlaces(results || []);
      } catch (err) {
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        console.error('Error fetching category places:', err);
        setDynamicPlaces([]);
        setFetchError(`Could not load live ${activeFilter} places for ${dest}. Showing curated India destinations instead.`);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingDynamic(false);
        }
      }
    };

    fetchCategoryPlaces();
    return () => controller.abort();
  }, [activeFilter, debouncedDestination, retryToken]);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    if (filter === 'All') {
      setDynamicPlaces([]);
      setFetchError('');
      setIsLoadingDynamic(false);
    }
  };

  const handleDestinationSelect = (item) => {
    setTargetDestination(item.name);
    setDebouncedDestination(item.name);
  };

  const handlePlanTripToPlace = (spot) => {
    const params = new URLSearchParams();
    params.set('dest', spot.name || spot.title);
    if (spot.lat) params.set('lat', spot.lat);
    if (spot.lon) params.set('lon', spot.lon);
    if (spot.address) params.set('address', spot.address);
    navigate(`/plan?${params.toString()}`);
  };

  const effectiveDynamicPlaces = activeFilter === 'All' ? [] : dynamicPlaces;
  const filteredDestinations = activeFilter === 'All'
    ? destinations
    : destinations.filter((dest) => dest.categories.includes(activeFilter));

  return (
    <div className="explore-container animate-fade-in">
      <div className="explore-header">
        <div className="explore-badge">
          <Sparkles size={16} aria-hidden="true" /> Dynamic India-Wide Category Discovery
        </div>
        <h1>Discover India by Interests</h1>
        <p>Explore real verified landmarks, beaches, temples, caves, and viewpoints across India.</p>

        <search>
          <div className="explore-search-bar-wrap">
            <label htmlFor="explore-dest-input" className="explore-search-label">
              <Compass size={16} aria-hidden="true" /> Explore In Destination:
            </label>
            <div className="explore-search-input-box">
              <LocationAutocomplete
                id="explore-dest-input"
                name="destination"
                value={targetDestination}
                onChange={(val) => setTargetDestination(val)}
                onSelect={handleDestinationSelect}
                placeholder="e.g. Vijayawada, Goa, Araku Valley, Visakhapatnam, Tirupati"
              />
            </div>
          </div>
        </search>

        <div className="filter-scroll-wrapper">
          <div className="filter-chips" role="group" aria-label="Interest categories">
            {ALL_CATEGORIES.map((filter) => (
              <button
                type="button"
                key={filter}
                aria-pressed={activeFilter === filter}
                className={`filter-chip ${activeFilter === filter ? 'active' : ''}`}
                onClick={() => handleFilterChange(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {fetchError && activeFilter !== 'All' && (
        <div className="explore-error-banner" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{fetchError}</span>
          <button
            type="button"
            className="secondary-btn sm-btn"
            onClick={() => setRetryToken((t) => t + 1)}
          >
            <RefreshCw size={14} aria-hidden="true" /> Retry
          </button>
        </div>
      )}

      <div className="results-meta" aria-live="polite">
        {isLoadingDynamic && activeFilter !== 'All' ? (
          <div className="loading-row">
            <Loader2 size={18} className="spin-icon text-primary" aria-hidden="true" />
            <span>Discovering real verified <strong>{activeFilter}</strong> places near <strong>{debouncedDestination || 'Vijayawada'}</strong>...</span>
          </div>
        ) : effectiveDynamicPlaces.length > 0 ? (
          <p>
            Showing <strong>{effectiveDynamicPlaces.length}</strong> real verified <strong>{activeFilter}</strong> places discovered near <strong>{debouncedDestination}</strong>
          </p>
        ) : (
          <p>
            Showing {filteredDestinations.length} curated destination{filteredDestinations.length !== 1 ? 's' : ''} {activeFilter !== 'All' ? `for ${activeFilter}` : 'across India'}
          </p>
        )}
      </div>

      <div className="explore-grid">
        {effectiveDynamicPlaces.length > 0 ? (
          effectiveDynamicPlaces.map((spot, idx) => (
            <div key={spot.placeId || spot.name || idx} className="explore-card hover-lift">
              <div className="explore-image-wrapper">
                <SafeImage
                  src={spot.image || spot.imageUrl || spot.photoUrl || spot.photo}
                  alt={spot.name || 'Attraction'}
                  category={spot.category || activeFilter}
                  destinationName={spot.name}
                  loading="lazy"
                />
                <div className="explore-verified-tag">
                  <CheckCircle2 size={12} aria-hidden="true" /> 100% Real Location
                </div>
              </div>

              <div className="explore-card-content">
                <div className="explore-card-header">
                  <h3>{spot.name || spot.title}</h3>
                  <span className="state-badge">
                    <MapPin size={12} aria-hidden="true" /> {getDestName(debouncedDestination)}, India
                  </span>
                </div>

                {spot.lat && spot.lon && (
                  <div className="spot-coords-pill">
                    {parseFloat(spot.lat).toFixed(4)}° N, {parseFloat(spot.lon).toFixed(4)}° E
                  </div>
                )}

                <p className="explore-description">
                  {spot.description || `Verified real ${spot.category || activeFilter} point of interest located in and around ${debouncedDestination}.`}
                </p>

                <div className="explore-tags">
                  <span className="tag">{spot.category || activeFilter}</span>
                  <span className="tag">Verified GPS</span>
                </div>

                <div className="explore-card-footer">
                  <div className="card-actions-flex">
                    <button
                      type="button"
                      onClick={() => handlePlanTripToPlace(spot)}
                      className="primary-btn sm-btn"
                    >
                      Plan a Trip
                    </button>
                    {spot.lat && spot.lon && (
                      <button
                        type="button"
                        onClick={() => setMapModalPlace(spot)}
                        className="map-icon-btn"
                        title="Locate on Map"
                        aria-label={`Locate ${spot.name || spot.title} on map`}
                      >
                        <Map size={16} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : filteredDestinations.length > 0 ? (
          filteredDestinations.map((dest) => (
            <div key={dest.id} className="explore-card hover-lift">
              <Link to={`/plan?dest=${encodeURIComponent(dest.name)}`} className="explore-image-wrapper">
                <SafeImage
                  src={dest.image || dest.imageUrl || dest.photoUrl || dest.heroImage}
                  alt={dest.name}
                  category={dest.categories?.[0] || 'Heritage'}
                  destinationId={dest.id}
                  destinationName={dest.name}
                  loading="lazy"
                />
                <div className="explore-rating">★ {dest.rating}</div>
              </Link>

              <div className="explore-card-content">
                <div className="explore-card-header">
                  <h3>{getDestName(dest.name)}</h3>
                  <span className="state-badge"><MapPin size={12} aria-hidden="true" /> {getDestState(dest.state)}</span>
                </div>

                <p className="explore-description">{dest.description}</p>

                <div className="explore-tags">
                  {dest.categories.slice(0, 3).map((tag) => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                  {dest.categories.length > 3 && <span className="tag">+{dest.categories.length - 3}</span>}
                </div>

                <div className="explore-card-footer">
                  <div className="best-time">
                    <small>Best time: {dest.bestTimeToVisit}</small>
                  </div>
                  <div className="card-actions">
                    <Link to={`/plan?dest=${encodeURIComponent(dest.name)}`} className="primary-btn sm-btn">
                      Plan a Trip
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="no-results">
            <p>No verified destinations found matching your criteria.</p>
            <button type="button" onClick={() => handleFilterChange('All')} className="secondary-btn">View All India</button>
          </div>
        )}
      </div>

      {mapModalPlace && (
        <PlaceMapModal
          place={mapModalPlace}
          onClose={() => setMapModalPlace(null)}
          onPlanTrip={() => {
            const p = mapModalPlace;
            setMapModalPlace(null);
            handlePlanTripToPlace(p);
          }}
        />
      )}
    </div>
  );
};

const Explore = () => {
  const location = useLocation();
  const { matchedCat, destParam } = parseExploreParams(location.search);
  return <ExploreContent key={location.search} initialFilter={matchedCat} initialDestination={destParam} />;
};

export default Explore;
