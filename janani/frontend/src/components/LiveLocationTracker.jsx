import React, { useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  findNearbyFacilities,
  findNearestAnganwadiContact,
  getCurrentLocation,
  stopLiveLocation,
  watchLiveLocation,
} from '../services/locationService';
import useNearbyFacilities from '../hooks/useNearbyFacilities';
import { getNearestAnganwadiContact } from '../api';

const searchRegisteredAnganwadiContact = async (location, { signal } = {}) => {
  const { contact } = await getNearestAnganwadiContact(location, { signal });
  return contact ? [{ ...contact, type: 'anganwadi' }] : [];
};

const labels = {
  en: {
    heading: 'Nearby hospitals and Anganwadis',
    description: 'Choose a location option to find nearby hospitals and Anganwadi centres within 10 km.',
    current: 'Use current location',
    locating: 'Getting location…',
    live: 'Start live tracking',
    stop: 'Stop live tracking',
    active: 'Live location tracking is on. Nearby places update when your location changes.',
    accuracy: 'Location accuracy',
    updated: 'Updated',
    searching: 'Searching nearby places…',
    searchingContact: 'Finding the nearest registered Anganwadi phone number…',
    empty: 'No matching hospitals or Anganwadi centres were found within 10 km.',
    hospitals: 'Hospitals',
    anganwadis: 'Anganwadis',
    openMap: 'Open in Maps',
    findAnganwadiMap: 'Search Anganwadis on Google Maps',
    call: 'Call',
    privacy: 'Your coordinates are sent to OpenStreetMap to find nearby listings. Map links open Google Maps; listings may be incomplete or unverified.',
    credit: '© OpenStreetMap contributors',
    emergencyHeading: 'Nearest Anganwadi contact',
    emergencyDescription: 'Use your current or live location to find the nearest Anganwadi centre with a registered phone number.',
    emergencyNoPhone: 'No nearby Anganwadi phone number is registered in JANANI. Use the map to find a centre; it cannot provide a verified phone number here.',
    emergencyNote: 'Registered centre number; it is not verified as an individual ASHA-worker number.',
    emergencyPrivacy: 'Your coordinates are sent to JANANI to search its Anganwadi directory.',
    directoryUnavailable: 'Could not load JANANI’s Anganwadi directory. Check your connection and try again.',
  },
  kn: {
    heading: 'ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆಗಳು ಮತ್ತು ಅಂಗನವಾಡಿಗಳು',
    description: '10 ಕಿ.ಮೀ. ಒಳಗಿನ ಆಸ್ಪತ್ರೆಗಳು ಮತ್ತು ಅಂಗನವಾಡಿಗಳನ್ನು ಹುಡುಕಲು ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ.',
    current: 'ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ',
    locating: 'ಸ್ಥಳ ಪಡೆಯಲಾಗುತ್ತಿದೆ…',
    live: 'ಲೈವ್ ಟ್ರ್ಯಾಕಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ',
    stop: 'ಲೈವ್ ಟ್ರ್ಯಾಕಿಂಗ್ ನಿಲ್ಲಿಸಿ',
    active: 'ಲೈವ್ ಸ್ಥಳ ಟ್ರ್ಯಾಕಿಂಗ್ ಸಕ್ರಿಯವಾಗಿದೆ. ಸ್ಥಳ ಬದಲಾದಾಗ ಹತ್ತಿರದ ಸ್ಥಳಗಳು ನವೀಕರಿಸುತ್ತವೆ.',
    accuracy: 'ಸ್ಥಳದ ನಿಖರತೆ',
    updated: 'ನವೀಕರಿಸಲಾಗಿದೆ',
    searching: 'ಹತ್ತಿರದ ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…',
    searchingContact: 'ಹತ್ತಿರದ ನೋಂದಾಯಿತ ಅಂಗನವಾಡಿ ಫೋನ್ ಸಂಖ್ಯೆಯನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…',
    empty: '10 ಕಿ.ಮೀ. ಒಳಗೆ ಆಸ್ಪತ್ರೆಗಳು ಅಥವಾ ಅಂಗನವಾಡಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    hospitals: 'ಆಸ್ಪತ್ರೆಗಳು',
    anganwadis: 'ಅಂಗನವಾಡಿಗಳು',
    openMap: 'ನಕ್ಷೆಯಲ್ಲಿ ತೆರೆಯಿರಿ',
    findAnganwadiMap: 'Google Maps ನಲ್ಲಿ ಅಂಗನವಾಡಿಗಳನ್ನು ಹುಡುಕಿ',
    call: 'ಕರೆ ಮಾಡಿ',
    privacy: 'ಹತ್ತಿರದ ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಲು ನಿಮ್ಮ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು OpenStreetMap ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ. ನಕ್ಷೆ ಲಿಂಕ್‌ಗಳು Google Maps ತೆರೆಯುತ್ತವೆ; ಮಾಹಿತಿ ಅಪೂರ್ಣವಾಗಿರಬಹುದು.',
    credit: '© OpenStreetMap ಕೊಡುಗೆದಾರರು',
    emergencyHeading: 'ಹತ್ತಿರದ ಅಂಗನವಾಡಿ ಸಂಪರ್ಕ',
    emergencyDescription: 'ಹತ್ತಿರದ ನೋಂದಾಯಿತ ಫೋನ್ ಸಂಖ್ಯೆಯಿರುವ ಅಂಗನವಾಡಿ ಕೇಂದ್ರವನ್ನು ಹುಡುಕಲು ಪ್ರಸ್ತುತ ಅಥವಾ ಲೈವ್ ಸ್ಥಳ ಬಳಸಿ.',
    emergencyNoPhone: 'JANANI ಯಲ್ಲಿ ಹತ್ತಿರದ ಅಂಗನವಾಡಿ ಫೋನ್ ಸಂಖ್ಯೆ ನೋಂದಾಯಿಸಿಲ್ಲ. ಕೇಂದ್ರವನ್ನು ಹುಡುಕಲು ನಕ್ಷೆ ಬಳಸಿ; ಇಲ್ಲಿ ಪರಿಶೀಲಿತ ಫೋನ್ ಸಂಖ್ಯೆ ಲಭ್ಯವಿಲ್ಲ.',
    emergencyNote: 'ನೋಂದಾಯಿತ ಕೇಂದ್ರದ ಸಂಖ್ಯೆ; ವೈಯಕ್ತಿಕ ಆಶಾ ಕಾರ್ಯಕರ್ತೆಯ ಸಂಖ್ಯೆಯೆಂದು ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.',
    emergencyPrivacy: 'ನಿಮ್ಮ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು JANANI ಯ ಅಂಗನವಾಡಿ ಡೈರೆಕ್ಟರಿಯಲ್ಲಿ ಹುಡುಕಲು JANANI ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.',
    directoryUnavailable: 'JANANI ಯ ಅಂಗನವಾಡಿ ಡೈರೆಕ್ಟರಿಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ. ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
  },
  hi: {
    heading: 'पास के अस्पताल और आंगनवाड़ी केंद्र',
    description: '10 किमी के भीतर अस्पताल और आंगनवाड़ी केंद्र खोजने के लिए स्थान चुनें।',
    current: 'मेरा वर्तमान स्थान उपयोग करें',
    locating: 'लोकेशन प्राप्त हो रही है…',
    live: 'लाइव ट्रैकिंग शुरू करें',
    stop: 'लाइव ट्रैकिंग रोकें',
    active: 'लाइव लोकेशन ट्रैकिंग चालू है। स्थान बदलने पर पास के स्थान अपडेट होंगे।',
    accuracy: 'लोकेशन की सटीकता',
    updated: 'अपडेट किया गया',
    searching: 'पास के स्थान खोजे जा रहे हैं…',
    searchingContact: 'सबसे पास के पंजीकृत आंगनवाड़ी फोन नंबर को खोजा जा रहा है…',
    empty: '10 किमी के भीतर कोई अस्पताल या आंगनवाड़ी केंद्र नहीं मिला।',
    hospitals: 'अस्पताल',
    anganwadis: 'आंगनवाड़ी केंद्र',
    openMap: 'मैप में खोलें',
    findAnganwadiMap: 'Google Maps पर आंगनवाड़ी खोजें',
    call: 'कॉल करें',
    privacy: 'पास के स्थान खोजने के लिए निर्देशांक OpenStreetMap को भेजे जाते हैं। मैप लिंक Google Maps खोलते हैं; सूची अधूरी हो सकती है।',
    credit: '© OpenStreetMap योगदानकर्ता',
    emergencyHeading: 'पास का आंगनवाड़ी संपर्क',
    emergencyDescription: 'पास के पंजीकृत फोन नंबर वाले आंगनवाड़ी केंद्र को खोजने के लिए वर्तमान या लाइव लोकेशन का उपयोग करें।',
    emergencyNoPhone: 'JANANI में पास के आंगनवाड़ी का फोन नंबर पंजीकृत नहीं है। केंद्र खोजने के लिए मैप खोलें; यहां सत्यापित फोन नंबर उपलब्ध नहीं है।',
    emergencyNote: 'पंजीकृत केंद्र का नंबर; इसे व्यक्तिगत आशा कार्यकर्ता का नंबर सत्यापित नहीं किया गया है।',
    emergencyPrivacy: 'आपके निर्देशांक JANANI की आंगनवाड़ी निर्देशिका में खोजने के लिए JANANI को भेजे जाते हैं।',
    directoryUnavailable: 'JANANI की आंगनवाड़ी निर्देशिका लोड नहीं हो सकी। कनेक्शन जांचें और फिर कोशिश करें।',
  },
};

const displayDistance = (distanceKm) => (
  distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1)} km`
);

function LiveLocationTracker({ language = 'en', mode = 'facilities' }) {
  const text = labels[language] || labels.en;
  const emergencyMode = mode === 'emergency';
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [locating, setLocating] = useState(false);
  const [tracking, setTracking] = useState(false);
  const watchId = useRef(null);
  const {
    facilities,
    loading: searching,
    error: searchError,
    hasSearched,
    refresh: refreshFacilities,
  } = useNearbyFacilities(
    location,
    emergencyMode ? searchRegisteredAnganwadiContact : findNearbyFacilities,
  );
  const emergencyContact = findNearestAnganwadiContact(facilities);

  useEffect(() => () => {
    stopLiveLocation(watchId.current);
  }, []);

  const useCurrentLocation = async () => {
    setLocationError('');
    setLocating(true);
    try {
      setLocation(await getCurrentLocation());
      refreshFacilities();
    } catch (error) {
      setLocationError(error.message);
    } finally {
      setLocating(false);
    }
  };

  const startTracking = () => {
    setLocationError('');
    if (watchId.current !== null) return;

    watchId.current = watchLiveLocation(
      setLocation,
      (errorMessage) => {
        setLocationError(errorMessage);
        stopLiveLocation(watchId.current);
        watchId.current = null;
        setTracking(false);
      }
    );
    setTracking(watchId.current !== null);
  };

  const stopTracking = () => {
    stopLiveLocation(watchId.current);
    watchId.current = null;
    setTracking(false);
  };

  return (
    <section className="location-tracker">
      <h3>{emergencyMode ? text.emergencyHeading : text.heading}</h3>
      <p>{emergencyMode ? text.emergencyDescription : text.description}</p>
      {emergencyMode && <p className="nearby-location-note">{text.emergencyPrivacy}</p>}
      {!emergencyMode && <p className="nearby-location-note">{text.privacy}</p>}
      <div className="pregnancy-location-actions">
        <button type="button" className="primary-button" onClick={useCurrentLocation} disabled={locating}>
          <MapPin size={17} /> {locating ? text.locating : text.current}
        </button>
        <button type="button" className="outline-button" onClick={tracking ? stopTracking : startTracking}>
          {tracking ? text.stop : text.live}
        </button>
      </div>
      {tracking && <p role="status">{text.active}</p>}
      {location && !emergencyMode && (
        <div className="location-details" role="status">
          <strong>{location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}</strong>
          <span>{text.accuracy}: {Math.round(location.accuracy)} m</span>
          <span>{text.updated}: {new Date(location.recordedAt).toLocaleTimeString()}</span>
        </div>
      )}
      {!emergencyMode && (
        <a
          className="outline-button"
          href={location
            ? `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}+Anganwadi`
            : 'https://www.google.com/maps/search/?api=1&query=Anganwadi+near+me'}
          target="_blank"
          rel="noopener noreferrer"
        >
          {text.findAnganwadiMap}
        </a>
      )}
      {locationError && <p className="form-error" role="alert">{locationError}</p>}
      {searching && <p role="status">{emergencyMode ? text.searchingContact : text.searching}</p>}
      {searchError && <p className="form-error" role="alert">{text.directoryUnavailable}</p>}
      {emergencyMode ? (
        emergencyContact ? (
          <div className="care-list">
            <div>
              <strong>{emergencyContact.name}</strong>
              <small>{displayDistance(emergencyContact.distanceKm)} away</small>
              <a className="outline-button" href={`tel:${emergencyContact.phone.replace(/[^\d+]/g, '')}`}>
                {emergencyContact.phone}
              </a>
              <small>{text.emergencyNote}</small>
            </div>
          </div>
        ) : location && hasSearched && !searching && !searchError ? <p>{text.emergencyNoPhone}</p> : null
      ) : (
        <>
          {location && hasSearched && !searching && !searchError && facilities.length === 0 && <p>{text.empty}</p>}
          {['hospital', 'anganwadi'].map((type) => {
            const matches = facilities.filter((facility) => facility.type === type);
            if (matches.length === 0) return null;
            return (
              <section className="nearby-facility-group" key={type}>
                <h4>{type === 'hospital' ? text.hospitals : text.anganwadis}</h4>
                <div className="care-list">
                  {matches.map((facility) => (
                    <div key={facility.id}>
                      <strong>{facility.name}</strong>
                      <small>{facility.address || `${displayDistance(facility.distanceKm)} away`}</small>
                      {facility.address && <small>{displayDistance(facility.distanceKm)} away</small>}
                      <a
                        className="outline-button"
                        href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {text.openMap}
                      </a>
                      {facility.phone && /^\+?[\d\s()-]+$/.test(facility.phone) && /\d/.test(facility.phone) && (
                        <a className="outline-button" href={`tel:${facility.phone.replace(/[^\d+]/g, '')}`}>{text.call}</a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}
      {emergencyMode && (
        <a
          className="outline-button"
          href={location
            ? `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}+Anganwadi`
            : 'https://www.google.com/maps/search/?api=1&query=Anganwadi+near+me'}
          target="_blank"
          rel="noopener noreferrer"
        >
          {text.findAnganwadiMap}
        </a>
      )}
      {!emergencyMode && <small className="nearby-location-note"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">{text.credit}</a>.</small>}
    </section>
  );
}

export default LiveLocationTracker;
