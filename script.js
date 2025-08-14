const weatherBox = document.getElementById("weather-content");
const forecastBox = document.getElementById("forecast");
const API_KEY = "f8bd0e555f330aa593e098dcc8e8bd83"; 


function fetchWeatherByCoords(lat, lon) {
  const weatherURL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

  fetch(weatherURL)
    .then(res => res.json())
    .then(data => updateWeatherUI(data));

  fetch(forecastURL)
    .then(res => res.json())
    .then(data => updateForecastUI(data));
}

function fetchWeatherByCity(city) {
  const weatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

  fetch(weatherURL)
    .then(res => res.json())
    .then(data => {
      updateWeatherUI(data);
      fetchAirQuality(data.coord.lat, data.coord.lon);
    });

  fetch(forecastURL)
    .then(res => res.json())
    .then(data => updateForecastUI(data));
}

function fetchAirQuality(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (data.list.length > 0) {
        const aqiBox = document.getElementById("air-quality");
        const quality = ["Good", "Fair", "Moderate", "Poor", "Very Poor"];
        aqiBox.innerText = `🌫️ Air Quality: ${quality[data.list[0].main.aqi - 1]}`;
      }
    });
}


function updateWeatherUI(data) {
  const city = data.name;
  const temp = data.main.temp.toFixed(1);
  const feelsLike = data.main.feels_like.toFixed(1);
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;
  const windDeg = data.wind.deg;
  const condition = capitalize(data.weather[0].description);
  const icon = data.weather[0].icon;
  const rain = data.rain?.["1h"] || 0;

  weatherBox.innerHTML = `
    <div class="fade-in">
      <h2>${city}</h2>
      <img class="weather-icon" src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${condition}">
      <p><strong>${temp}°C</strong> (Feels like ${feelsLike}°C)</p>
      <p>${condition}</p>
      <hr>
      <p>💧 Humidity: ${humidity}%</p>
      <p>🌬️ Wind: ${windSpeed} m/s (${windDeg}°)</p>
      <p>🌧️ Rain (1h): ${rain} mm</p>
      <p id="air-quality">🌫️ Air Quality: loading...</p>
    </div>
  `;

  fetchAirQuality(data.coord.lat, data.coord.lon);
  updateBackground(condition);
}

function updateForecastUI(data) {
  forecastBox.innerHTML = "";
  const daysMap = {};

  data.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];
    if (!daysMap[date]) {
      daysMap[date] = item;
    }
  });

  Object.entries(daysMap).slice(0, 5).forEach(([date, info]) => {
    const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
    forecastBox.innerHTML += `
      <div class="forecast-day fade-in">
        <strong>${dayName}</strong>
        <br>
        <img src="https://openweathermap.org/img/wn/${info.weather[0].icon}.png" alt="">
        <br>
        ${info.main.temp.toFixed(1)}°C
      </div>
    `;
  });
}

function updateBackground(condition) {
  const conditionLower = condition.toLowerCase();
  const app = document.getElementById("app");

  if (conditionLower.includes("rain")) {
    document.body.style.background = "linear-gradient(to right, #667db6, #0082c8)";
  } else if (conditionLower.includes("clear")) {
    document.body.style.background = "linear-gradient(to right, #fceabb, #f8b500)";
  } else if (conditionLower.includes("cloud")) {
    document.body.style.background = "linear-gradient(to right, #d7d2cc, #304352)";
  } else {
    document.body.style.background = "linear-gradient(to right, #c2e9fb, #a1c4fd)";
  }
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}


document.getElementById("searchBtn").addEventListener("click", () => {
  const city = document.getElementById("cityInput").value;
  if (city) {
    fetchWeatherByCity(city);
  }
});

document.getElementById("darkModeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
});


navigator.geolocation.getCurrentPosition(
  pos => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
  () => fetchWeatherByCity("Chennai")
);

