import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);

  // 1. Core Fetch Function
  const fetchWeather = async (lat, lon, displayName) => {
    setLoading(true);
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      const data = await res.json();
      setWeather(data.current_weather);
      setCity(displayName);
      
      // PERSISTENCE: Save the last successful search to LocalStorage
      localStorage.setItem('lastCityCoords', JSON.stringify({ lat, lon, name: displayName }));
      
      setLoading(false);
    } catch (error) {
      alert("Error fetching weather data.");
      setLoading(false);
    }
  };

  // 2. Search by City Name (Geocoding)
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    
    setLoading(true);
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${searchInput}&count=1`);
      const data = await res.json();
      
      if (!data.results) {
        alert("City not found!");
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = data.results[0];
      fetchWeather(latitude, longitude, `${name}, ${country}`);
      setSearchInput("");
    } catch (error) {
      setLoading(false);
    }
  };

  // 3. GEOLOCATION: Get user's current position
  const getMyLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported by your browser.");
    
    setLoading(true);
    navigator.geolocation.getCurrentPosition((pos) => {
      fetchWeather(pos.coords.latitude, pos.coords.longitude, "Your Location");
    }, () => {
      alert("Could not get location. Check browser permissions.");
      setLoading(false);
    });
  };

  // 4. ON LOAD: Check LocalStorage first, then fallback to London
  useEffect(() => {
    const savedData = localStorage.getItem('lastCityCoords');
    if (savedData) {
      const { lat, lon, name } = JSON.parse(savedData);
      fetchWeather(lat, lon, name);
    } else {
      fetchWeather(51.5074, -0.1278, "London, UK"); // Fallback
    }
  }, []);

  return (
    <div className="app-container">
      <div className="weather-card">
        <div className="controls">
          <form onSubmit={handleSearch} className="search-form">
            <input 
              type="text" 
              placeholder="Search city..." 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)} 
            />
            <button type="submit">🔍</button>
          </form>
          <button onClick={getMyLocation} className="geo-btn">📍 Use My Location</button>
        </div>

        {loading ? (
          <div className="loader">Searching...</div>
        ) : (
          <div className="weather-display">
            <h1 className="city-name">{city}</h1>
            <div className="temp-circle">
              {Math.round(weather.temperature)}°
            </div>
            <div className="info-grid">
              <div className="info-item">
                <p>WIND</p>
                <strong>{weather.windspeed} km/h</strong>
              </div>
              <div className="info-item">
                <p>DIRECTION</p>
                <strong>{weather.winddirection}°</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;