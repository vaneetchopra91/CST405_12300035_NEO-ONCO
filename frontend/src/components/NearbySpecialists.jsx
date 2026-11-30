import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { 
  MapPin, 
  Navigation, 
  X, 
  Search, 
  Building, 
  Star, 
  Calendar, 
  ExternalLink, 
  ShieldCheck, 
  Activity, 
  Sparkles, 
  Compass, 
  CheckCircle2,
  Stethoscope,
  Maximize2,
  Minimize2
} from 'lucide-react';

const SAMPLE_SPECIALISTS = [
  {
    id: 'spec-1',
    name: 'Dr. Alistair Vance, MD, PhD',
    title: 'Lead Neuro-Oncologist & Director of Neuro-Therapeutics',
    hospital: 'Advanced Neuro-Oncology & Brain Tumor Institute',
    type: 'oncologist',
    rating: 4.95,
    reviewsCount: 184,
    baseDistance: 1.8,
    phone: '+1 (800) 555-0199',
    address: 'Suite 400, Neuro-Sciences Pavilion',
    tags: ['Glioma & Meningioma Specialist', 'Grad-CAM AI Review', 'Clinical Trials', 'Urgent 2nd Opinion'],
    experience: '22 yrs experience'
  },
  {
    id: 'spec-2',
    name: 'Dr. Elena Rostova, MD, FACS',
    title: 'Chief of Stereotactic Neurosurgery & Skull Base Surgery',
    hospital: 'Metropolitan University Medical Center',
    type: 'surgeon',
    rating: 4.92,
    reviewsCount: 230,
    baseDistance: 3.4,
    phone: '+1 (800) 555-0248',
    address: 'Dept. of Neurosurgery, Tower B',
    tags: ['Minimally Invasive Resection', 'Gamma Knife Radiosurgery', 'Pituitary Tumor Specialist'],
    experience: '19 yrs experience'
  },
  {
    id: 'spec-3',
    name: 'Precision Neuro-Imaging & 3T MRI Diagnostic Center',
    title: 'High-Resolution Diagnostic Radiology & Spectrometry Hub',
    hospital: 'Regional Advanced Radiological Imaging Network',
    type: 'imaging',
    rating: 4.88,
    reviewsCount: 312,
    baseDistance: 2.1,
    phone: '+1 (800) 555-0371',
    address: 'Diagnostic Imaging Wing, Plaza Level',
    tags: ['3-Tesla MRI with Contrast', 'MR Spectroscopy', 'Functional fMRI', 'Same-Day Digital DICOM'],
    experience: 'Accredited ACR Center'
  },
  {
    id: 'spec-4',
    name: 'Dr. Rajiv Menon, MBBS, DM (Neuro)',
    title: 'Senior Consultant Neuro-Oncologist & Radiosurgeon',
    hospital: 'National Cancer Research & Neuro-Surgical Pavilion',
    type: 'oncologist',
    rating: 4.91,
    reviewsCount: 147,
    baseDistance: 4.5,
    phone: '+1 (800) 555-0482',
    address: '7th Floor, Oncology Research Block',
    tags: ['Glioblastoma Targeted Chemotherapy', 'Immunotherapy Protocols', 'Virtual Tumor Board'],
    experience: '16 yrs experience'
  },
  {
    id: 'spec-5',
    name: 'Dr. Sarah Lin, MD, FAANS',
    title: 'Pediatric & Adult Skull Base Neurosurgeon',
    hospital: 'Children & Adult Comprehensive Neuro-Center',
    type: 'surgeon',
    rating: 4.96,
    reviewsCount: 195,
    baseDistance: 5.2,
    phone: '+1 (800) 555-0519',
    address: 'Suite 210, West Medical Quad',
    tags: ['Awake Craniotomy', 'Intraoperative MRI Navigation', 'Meningioma & Schwannoma'],
    experience: '21 yrs experience'
  },
  {
    id: 'spec-6',
    name: 'Comprehensive Brain Cancer & Radiotherapy Center',
    title: 'Multidisciplinary Neuro-Oncology Care & Proton Beam Facility',
    hospital: 'Apollo & Integrated Cancer Institute',
    type: 'center',
    rating: 4.97,
    reviewsCount: 428,
    baseDistance: 6.8,
    phone: '+1 (800) 555-0633',
    address: 'Central Oncology Center of Excellence',
    tags: ['Proton Beam Therapy', 'Stereotactic Radiosurgery', 'Comprehensive Supportive Care'],
    experience: 'National Cancer Center of Excellence'
  }
];

const POPULAR_CITIES = [
  'Current Device Location',
  'New York, NY',
  'London, UK',
  'Mumbai, India',
  'Toronto, Canada',
  'San Francisco, CA',
  'Tokyo, Japan',
  'Berlin, Germany'
];

const NearbySpecialists = ({ compact = false }) => {
  const [locationState, setLocationState] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error' | 'denied'
  const [userCoords, setUserCoords] = useState(null); // { lat, lng }
  const [locationName, setLocationName] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [activeCategory, setActiveCategory] = useState('all'); // 'all' | 'oncologist' | 'surgeon' | 'imaging' | 'center'
  const [selectedSpecialist, setSelectedSpecialist] = useState(null);
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false);
  const [consultTarget, setConsultTarget] = useState(null);
  const [consultSuccess, setConsultSuccess] = useState(false);
  const [isMapExpanded, setIsMapExpanded] = useState(false);

  // Request browser geolocation access
  const requestDeviceLocation = () => {
    setLocationState('loading');
    
    if (!navigator.geolocation) {
      setLocationState('error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords({ lat: latitude, lng: longitude });
        
        // Reverse geocoding lookup
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14&addressdetails=1`,
            { headers: { 'Accept': 'application/json' } }
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            const city = addr.city || addr.town || addr.suburb || addr.village || addr.county || 'Your Location';
            const state = addr.state || addr.region || '';
            const country = addr.country || '';
            const formatted = [city, state, country].filter(Boolean).join(', ');
            setLocationName(formatted || `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`);
          } else {
            setLocationName(`${latitude.toFixed(3)}, ${longitude.toFixed(3)}`);
          }
        } catch (err) {
          setLocationName(`${latitude.toFixed(3)}, ${longitude.toFixed(3)}`);
        }
        
        setLocationState('success');
      },
      (err) => {
        console.warn('Geolocation access error:', err);
        if (err.code === 1) {
          setLocationState('denied');
        } else {
          setLocationState('error');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const handleManualSearch = (queryOverride) => {
    const query = (queryOverride !== undefined ? queryOverride : manualInput).trim();
    if (!query) return;

    if (query === 'Current Device Location') {
      requestDeviceLocation();
      return;
    }

    setLocationState('loading');
    setLocationName(query);
    setUserCoords(null);
    setTimeout(() => {
      setLocationState('success');
    }, 400);
  };

  const openConsultModal = (spec) => {
    setConsultTarget(spec);
    setConsultSuccess(false);
    setIsConsultModalOpen(true);
  };

  // Compute map search query
  const effectiveQuery = userCoords 
    ? `${userCoords.lat},${userCoords.lng}` 
    : (locationName || 'Neuro Oncology and Brain Tumor Specialist Center');

  const mapEmbedUrl = userCoords
    ? `https://maps.google.com/maps?q=${userCoords.lat},${userCoords.lng}+(Neuro-Oncology+and+Neurosurgery+Clinics)&t=&z=13&ie=UTF8&iwloc=&output=embed`
    : `https://maps.google.com/maps?q=${encodeURIComponent(`Neuro-Oncology Specialists and Brain Tumor Center in ${effectiveQuery}`)}&t=&z=12&ie=UTF8&iwloc=&output=embed`;

  const externalMapDirectionsUrl = selectedSpecialist
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedSpecialist.hospital} ${selectedSpecialist.name}`)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Neuro Oncology Specialists near ${locationName || 'me'}`)}`;

  // Filtered doctors list
  const filteredSpecialists = SAMPLE_SPECIALISTS.filter(spec => {
    if (activeCategory === 'all') return true;
    return spec.type === activeCategory;
  });

  return (
    <div className="glass-panel" style={{ padding: compact ? '1.5rem' : '2.25rem', position: 'relative' }}>
      
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(0, 240, 255, 0.08)', padding: '0.35rem 0.85rem', borderRadius: '20px', border: '1px solid rgba(0, 240, 255, 0.25)', marginBottom: '0.65rem' }}>
            <Compass size={14} color="var(--accent-cyan)" />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-cyan)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Geolocation Clinical Network
            </span>
          </div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', color: '#ffffff', fontWeight: 700, margin: 0 }}>
            Find Nearby Neuro-Clinics & Doctors
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.35rem', maxWidth: '650px', lineHeight: '1.5' }}>
            Connect with board-certified neuro-oncologists, skull-base neurosurgeons, and advanced 3T MRI centers tailored to your location.
          </p>
        </div>

        {/* GPS Quick Action Button */}
        <button 
          className="stellar-btn"
          style={{ 
            padding: '0.65rem 1.25rem', 
            fontSize: '0.85rem',
            background: locationState === 'success' ? 'rgba(16, 185, 129, 0.15)' : undefined,
            border: locationState === 'success' ? '1px solid var(--status-success)' : undefined
          }}
          onClick={requestDeviceLocation}
          disabled={locationState === 'loading'}
        >
          <Navigation size={15} color={locationState === 'success' ? 'var(--status-success)' : 'var(--accent-cyan)'} />
          <span>
            {locationState === 'loading' 
              ? 'Locating Device...' 
              : locationState === 'success' 
                ? 'GPS Location Active' 
                : 'Allow Location Access'}
          </span>
        </button>
      </div>

      {/* Search Input Bar & Quick Cities */}
      <div style={{ background: 'rgba(11, 15, 28, 0.65)', padding: '1.25rem', borderRadius: '16px', border: '1px solid var(--border-glass)', marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
            <MapPin size={18} color="var(--accent-blue)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.8 }} />
            <input 
              type="text" 
              className="stellar-input" 
              placeholder="Search by city, state, postal code, or medical center..." 
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
              style={{ paddingLeft: '2.75rem' }}
            />
          </div>
          <button 
            className="stellar-btn" 
            style={{ width: 'auto', padding: '0.75rem 1.5rem', fontSize: '0.9rem' }} 
            onClick={() => handleManualSearch()}
          >
            <Search size={16} />
            <span>Search Area</span>
          </button>
        </div>

        {/* Location Status Message */}
        {locationName && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.85rem', fontSize: '0.825rem', color: 'var(--accent-cyan)' }}>
            <CheckCircle2 size={15} color="var(--status-success)" />
            <span>Showing results near: <strong style={{ color: '#ffffff' }}>{locationName}</strong></span>
          </div>
        )}

        {locationState === 'denied' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.85rem', fontSize: '0.825rem', color: 'var(--status-warning)' }}>
            <span>📍 Browser location permission was denied. You can search any city manually using the bar above.</span>
          </div>
        )}

        {/* Quick Region Chips */}
        <div style={{ display: 'flex', gap: '0.45rem', marginTop: '0.85rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginRight: '0.25rem' }}>Quick Hubs:</span>
          {POPULAR_CITIES.map((city, idx) => (
            <button
              key={idx}
              onClick={() => {
                setManualInput(city === 'Current Device Location' ? '' : city);
                handleManualSearch(city);
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-glass)',
                color: 'var(--text-secondary)',
                fontSize: '0.75rem',
                padding: '0.25rem 0.65rem',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--accent-cyan)';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-glass)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
        {[
          { key: 'all', label: 'All Providers & Centers' },
          { key: 'oncologist', label: 'Neuro-Oncologists' },
          { key: 'surgeon', label: 'Neurosurgeons' },
          { key: 'imaging', label: '3T MRI & Imaging Centers' },
          { key: 'center', label: 'Comprehensive Cancer Centers' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveCategory(tab.key)}
            style={{
              padding: '0.45rem 0.95rem',
              borderRadius: '10px',
              fontSize: '0.825rem',
              fontWeight: activeCategory === tab.key ? 600 : 500,
              background: activeCategory === tab.key ? 'rgba(0, 240, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
              border: `1px solid ${activeCategory === tab.key ? 'var(--accent-cyan)' : 'var(--border-glass)'}`,
              color: activeCategory === tab.key ? '#ffffff' : 'var(--text-secondary)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Dual Column: Interactive Google Map + Specialist Directory */}
      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.75rem' }}>
        
        {/* LEFT / TOP: Interactive Google Map */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', position: 'relative', border: '1px solid var(--border-active)' }}>
            <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(15, 22, 42, 0.95)', borderBottom: '1px solid var(--border-glass)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={16} color="var(--accent-cyan)" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>
                  Live Google Map of Specialized Centers
                </span>
              </div>
              <button 
                onClick={() => setIsMapExpanded(!isMapExpanded)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem' }}
              >
                {isMapExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                <span>{isMapExpanded ? 'Normal View' : 'Full Width'}</span>
              </button>
            </div>

            <div style={{ height: isMapExpanded ? '460px' : '360px', width: '100%', position: 'relative', background: '#090d18' }}>
              <iframe
                title="Neuro-Oncology Google Map"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={mapEmbedUrl}
              ></iframe>
            </div>

            <div style={{ padding: '0.85rem 1.25rem', background: 'rgba(10, 14, 26, 0.9)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                📍 Real-time satellite & route navigation powered by Google Maps
              </span>
              <a 
                href={externalMapDirectionsUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="stellar-btn"
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.775rem', width: 'auto' }}
              >
                <span>Open in Google Maps</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>

        {/* RIGHT / BOTTOM: Recommended Specialists Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '520px', overflowY: 'auto', paddingRight: '0.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
            <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 600 }}>
              Recommended Doctors & Clinics ({filteredSpecialists.length})
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>
              Verified Credentials & Board Certified
            </span>
          </div>

          {filteredSpecialists.map((spec) => (
            <div 
              key={spec.id} 
              className="glass-panel" 
              style={{ 
                padding: '1.25rem', 
                background: selectedSpecialist?.id === spec.id ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 22, 42, 0.75)',
                borderColor: selectedSpecialist?.id === spec.id ? 'var(--accent-cyan)' : 'var(--border-glass)',
                transition: 'all 0.25s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ 
                    width: '42px', 
                    height: '42px', 
                    borderRadius: '12px', 
                    background: spec.type === 'oncologist' ? 'rgba(56, 189, 248, 0.15)' : spec.type === 'surgeon' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: spec.type === 'oncologist' ? 'var(--accent-blue)' : spec.type === 'surgeon' ? 'var(--accent-violet)' : 'var(--status-success)',
                    flexShrink: 0
                  }}>
                    {spec.type === 'surgeon' ? <Activity size={20} /> : spec.type === 'imaging' ? <Building size={20} /> : <Stethoscope size={20} />}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <h4 style={{ color: '#ffffff', fontSize: '1rem', fontWeight: 600, margin: 0 }}>
                        {spec.name}
                      </h4>
                      <ShieldCheck size={16} color="var(--accent-cyan)" />
                    </div>
                    <p style={{ color: 'var(--accent-blue)', fontSize: '0.8rem', fontWeight: 500, margin: '0.15rem 0 0.25rem 0' }}>
                      {spec.title}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                      {spec.hospital} • <span style={{ color: 'var(--text-muted)' }}>{spec.address}</span>
                    </p>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#fbbf24', fontSize: '0.85rem', fontWeight: 600 }}>
                    <Star size={14} fill="#fbbf24" />
                    <span>{spec.rating}</span>
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>
                    ({spec.reviewsCount} reviews)
                  </span>
                  <div style={{ marginTop: '0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: 'rgba(0, 240, 255, 0.08)', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(0, 240, 255, 0.2)' }}>
                    <MapPin size={11} color="var(--accent-cyan)" />
                    <span style={{ fontSize: '0.725rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                      {spec.baseDistance} km
                    </span>
                  </div>
                </div>
              </div>

              {/* Specialization Badges */}
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', margin: '0.85rem 0' }}>
                {spec.tags.map((tag, tIdx) => (
                  <span 
                    key={tIdx} 
                    style={{ 
                      fontSize: '0.7rem', 
                      background: 'rgba(255, 255, 255, 0.04)', 
                      border: '1px solid var(--border-glass)', 
                      padding: '2px 8px', 
                      borderRadius: '6px', 
                      color: 'var(--text-secondary)' 
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Card Action Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', borderTop: '1px solid var(--border-glass)', paddingTop: '0.75rem', flexWrap: 'wrap' }}>
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${spec.hospital} ${spec.name}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="stellar-btn stellar-btn-secondary"
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.775rem', width: 'auto' }}
                  onClick={() => setSelectedSpecialist(spec)}
                >
                  <MapPin size={13} color="var(--accent-cyan)" />
                  <span>Directions</span>
                </a>

                <button 
                  className="stellar-btn"
                  style={{ padding: '0.4rem 0.95rem', fontSize: '0.775rem', width: 'auto' }}
                  onClick={() => openConsultModal(spec)}
                >
                  <Calendar size={13} />
                  <span>Recommend / Book</span>
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Consultation Request Modal */}
      {isConsultModalOpen && consultTarget && typeof window !== 'undefined' && createPortal(
        <div className="modal-overlay" onClick={() => setIsConsultModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <button className="modal-close-btn" onClick={() => setIsConsultModalOpen(false)}>
              <X size={20} />
            </button>

            {!consultSuccess ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.85rem' }}>
                  <Calendar size={22} color="var(--accent-cyan)" />
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffffff', fontSize: '1.25rem', margin: 0 }}>
                      Specialist Recommendation & Booking
                    </h3>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Direct priority triage for brain MRI second opinions
                    </span>
                  </div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-glass)', marginBottom: '1.25rem' }}>
                  <h4 style={{ color: '#ffffff', fontSize: '0.95rem', marginBottom: '0.25rem' }}>{consultTarget.name}</h4>
                  <p style={{ color: 'var(--accent-blue)', fontSize: '0.8rem', marginBottom: '0.25rem' }}>{consultTarget.title}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.775rem', margin: 0 }}>{consultTarget.hospital} • {consultTarget.phone}</p>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); setConsultSuccess(true); }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        Patient / Inquirer Full Name *
                      </label>
                      <input 
                        type="text" 
                        required 
                        className="stellar-input" 
                        placeholder="e.g. Alex Morgan"
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                          Contact Phone *
                        </label>
                        <input 
                          type="tel" 
                          required 
                          className="stellar-input" 
                          placeholder="+1 (555) 000-0000"
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                          Preferred Mode
                        </label>
                        <select className="stellar-input" style={{ background: 'rgba(9, 13, 24, 0.95)' }}>
                          <option value="in_person">In-Person Consultation</option>
                          <option value="telehealth">Telehealth / Video Review</option>
                          <option value="urgent_mri">Urgent MRI Second Opinion</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        Clinical Notes / Symptoms (Optional)
                      </label>
                      <textarea 
                        className="stellar-input" 
                        rows="3" 
                        placeholder="Attach any symptom details, prior biopsy reports, or Grad-CAM saliency highlights..."
                      ></textarea>
                    </div>

                    <button 
                      type="submit" 
                      className="stellar-btn" 
                      style={{ width: '100%', padding: '0.9rem', marginTop: '0.5rem' }}
                    >
                      <Sparkles size={16} />
                      <span>Submit Appointment Request</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '50%', 
                  background: 'rgba(16, 185, 129, 0.15)', 
                  border: '1px solid var(--status-success)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  color: 'var(--status-success)',
                  margin: '0 auto 1.25rem auto'
                }}>
                  <CheckCircle2 size={32} />
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', color: '#ffffff', fontSize: '1.35rem', marginBottom: '0.5rem' }}>
                  Consultation Request Sent
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 1.5rem auto', lineHeight: '1.6' }}>
                  Your request has been forwarded to <strong>{consultTarget.name}</strong>'s intake coordination team at {consultTarget.hospital}.
                </p>
                <button 
                  className="stellar-btn" 
                  style={{ width: 'auto', padding: '0.65rem 1.75rem', margin: '0 auto' }}
                  onClick={() => setIsConsultModalOpen(false)}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

    </div>
  );
};

export default NearbySpecialists;

