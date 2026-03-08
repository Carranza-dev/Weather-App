import { useState, useEffect } from 'react'
import './App.css'

const API_KEY = '9cbc5f2c9e616012a45090eadba8cb62'

function App() {
  const [weather, setWeather]   = useState(null)
  const [forecast, setForecast] = useState([])
  const [city, setCity]         = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  // Al cargar la app, pide ubicación automática
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => fetchByCoords(pos.coords.latitude, pos.coords.longitude),
        ()  => fetchByCity('Tegucigalpa')
      )
    } else {
      fetchByCity('Tegucigalpa')
    }
  }, [])

  async function fetchByCoords(lat, lon) {
    setLoading(true)
    setError('')
    try {
      const [w, f] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`).then(r => r.json()),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`).then(r => r.json())
      ])
      setWeather(w)
      setForecast(parseForecast(f))
    } catch {
      setError('Could not fetch weather data.')
    }
    setLoading(false)
  }

  async function fetchByCity(name) {
    setLoading(true)
    setError('')
    try {
      const [w, f] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?q=${name}&appid=${API_KEY}&units=metric`).then(r => r.json()),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${name}&appid=${API_KEY}&units=metric`).then(r => r.json())
      ])
      if (w.cod === '404') { setError('City not found.'); setLoading(false); return }
      setWeather(w)
      setForecast(parseForecast(f))
    } catch {
      setError('Could not fetch weather data.')
    }
    setLoading(false)
  }

  function parseForecast(data) {
    const days = {}
    data.list.forEach(item => {
      const date = item.dt_txt.split(' ')[0]
      if (!days[date]) days[date] = item
    })
    return Object.values(days).slice(1, 6)
  }

  function handleSearch(e) {
    e.preventDefault()
    if (city.trim()) fetchByCity(city.trim())
  }

  function getIcon(code) {
    return `https://openweathermap.org/img/wn/${code}@2x.png`
  }

  function formatDay(dt_txt) {
    return new Date(dt_txt).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  return (
    <div className="app">

      {/* Búsqueda */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search city..."
          value={city}
          onChange={e => setCity(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch(e)}
        />
        <button onClick={handleSearch}>Search</button>
      </div>

      {loading && <div className="loading">Loading...</div>}
      {error   && <div className="error">{error}</div>}

      {weather && !loading && (
        <>
          {/* Clima actual */}
          <div className="current">
            <div className="current-left">
              <div className="city-name">{weather.name}, {weather.sys.country}</div>
              <div className="temp">{Math.round(weather.main.temp)}°C</div>
              <div className="desc">{weather.weather[0].description}</div>
              <div className="details">
                <div className="detail-item">
                  <span className="detail-label">Feels like</span>
                  <span>{Math.round(weather.main.feels_like)}°C</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Humidity</span>
                  <span>{weather.main.humidity}%</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Wind</span>
                  <span>{Math.round(weather.wind.speed * 3.6)} km/h</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Pressure</span>
                  <span>{weather.main.pressure} hPa</span>
                </div>
              </div>
            </div>
            <div className="current-right">
              <img src={getIcon(weather.weather[0].icon)} alt={weather.weather[0].description} />
            </div>
          </div>

          {/* Pronóstico 5 días */}
          <div className="forecast-title">5-Day Forecast</div>
          <div className="forecast">
            {forecast.map((day, i) => (
              <div className="forecast-card" key={i}>
                <div className="forecast-day">{formatDay(day.dt_txt)}</div>
                <img src={getIcon(day.weather[0].icon)} alt={day.weather[0].description} />
                <div className="forecast-temp">{Math.round(day.main.temp)}°C</div>
                <div className="forecast-desc">{day.weather[0].description}</div>
              </div>
            ))}
          </div>
        </>
      )}
      <footer>© 2025 weather web. All rights reserved - Carranza-dev.</footer>
    </div>
  )
  
}

export default App