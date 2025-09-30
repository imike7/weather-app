/*
// Конфигурация путей и селекторов
const WEATHER_DATA_PATH = "data/data.json";

const selectors = {
  cards: document.querySelectorAll('[data-js-card]'),
  cardValue: '[data-js-card-value]',
  cardHeader: '[data-js-card-header]',
  cardProgress: '[data-js-card-progress]',
  timeAfterSunrise: '[data-js-time-after-sunrise]',
  timeBeforeSunset: '[data-js-time-before-sunset]'
};

// Функция для загрузки данных
const loadWeatherData = async () => {
  try {
    const response = await fetch(WEATHER_DATA_PATH);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Ошибка загрузки данных погоды:', error);
    return null;
  }
};

const formatUnit = (unit) => {
  const unitMap = {
    'km': 'км',
    'm/s': 'м/с',
    '%': '%',
    'hPa': ' гПа'
  };
  return unitMap[unit] || unit;
};

// Функции для работы со временем остаются без изменений
const formatTime = (dateString) => {
  try {
    const date = new Date(dateString);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${hours}:${String(minutes).padStart(2, '0')}`;
  } catch (error) {
    return dateString;
  }
};

const getTimeDifference = (startTime, endTime) => {
  try {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diffMs = end - start;

    if (diffMs < 0) return '00:00';

    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${String(diffHours).padStart(2, '0')}:${String(diffMinutes).padStart(2, '0')}`;
  } catch (error) {
    return '00:00';
  }
};

const updateProgressInput = (card, detailType, value) => {
  const progressInput = card.querySelector(selectors.cardProgress);
  progressInput.style.setProperty('--progress-percent', `${percent}%`);
  if (!progressInput) return;

  const progressConfig = {
    'влажность': {
      min: 0,
      max: 100,
      getValue: (val) => val
    },
    'давление': {
      min: 0,
      max: 1000,
      getValue: (val) => val
    },
    'видимость': {
      min: 0,
      max: 100,
      getValue: (val) => val
    },
  };

  const config = progressConfig[detailType];
  if (config) {
    progressInput.min = config.min;
    progressInput.max = config.max;
    progressInput.value = config.getValue(value);

    const percent = ((progressInput.value - progressInput.min) /
      (progressInput.max - progressInput.min)) * 100;
    progressInput.style.setProperty('--thumb-position', `${percent}%`);
  }
};

const updateTimeAfterSunrise = (card, weatherData) => {
  const timeElement = card.querySelector(selectors.timeAfterSunrise);
  if (!timeElement) return;

  const timePassed = getTimeDifference(weatherData.sunrise, weatherData.time);
  timeElement.textContent = `Прошло: ${timePassed}`;
};

const updateTimeBeforeSunset = (card, weatherData) => {
  const timeElement = card.querySelector(selectors.timeBeforeSunset);
  if (!timeElement) return;

  const timeLeft = getTimeDifference(weatherData.time, weatherData.sunset);
  timeElement.textContent = `Осталось: ${timeLeft}`;
};

const updateCardData = (card, weatherData) => {
  const valueElement = card.querySelector(selectors.cardValue);
  const headerElement = card.querySelector(selectors.cardHeader);

  if (!headerElement || !valueElement) {
    console.warn('Не найдены элементы карточки:', card);
    return;
  }

  const detailType = headerElement.textContent.toLowerCase();

  // Создаем мапы на основе загруженных данных
  const unitMap = {
    'влажность': ` ${formatUnit(weatherData.units?.humidity || '%')}`,
    'давление': ` ${formatUnit(weatherData.units?.pressure || 'hPa')}`,
    'видимость': ` ${formatUnit(weatherData.units?.visibility || 'km')}`,
    'рассвет': '',
    'закат': '',
    'сила ветра': ` ${formatUnit(weatherData.units?.wind || 'm/s')}`
  };

  const valueMap = {
    'влажность': weatherData.humidity,
    'давление': weatherData.pressure,
    'видимость': weatherData.visibility,
    'рассвет': weatherData.sunrise,
    'закат': weatherData.sunset,
    'сила ветра': weatherData.wind
  };

  if (valueMap[detailType] === undefined) {
    console.warn(`Неизвестный тип данных: ${detailType}`);
    return;
  }

  let value = valueMap[detailType];
  const unit = unitMap[detailType] || '';

  if (detailType !== 'рассвет' && detailType !== 'закат') {
    updateProgressInput(card, detailType, value, weatherData);
  }

  if (detailType === 'рассвет') {
    updateTimeAfterSunrise(card, weatherData);
    value = formatTime(value);
  } else if (detailType === 'закат') {
    updateTimeBeforeSunset(card, weatherData);
    value = formatTime(value);
  }

  valueElement.textContent = `${value}${unit}`;
};

export const initWeatherCards = async () => {
  if (!selectors.cards.length) {
    console.warn('Карточки погоды не найдены на странице');
    return;
  }

  const weatherData = await loadWeatherData();
  if (!weatherData) {
    console.error('Не удалось загрузить данные погоды');
    return;
  }

  selectors.cards.forEach(card => updateCardData(card, weatherData));
};
*/

class WeatherCard {
  selectors = {
    root: '[data-js-weather-main]',
  };

  stateClasses = {
    isVisible: 'is-visible',
  }

  data = 'data/data.json'

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root)
    this.weatherData = null;
    this.render()
    this.init()
  }

  async loadWeatherData() {
    const response = await fetch(this.data)
    if (!response.ok) {
      throw new Error('Failed to load weather data')
    }
    this.weatherData = await response.json()
  }

  formatRussianDate(isoString) {
    const date = new Date(isoString);

    return new Intl.DateTimeFormat('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(date);
  }

  formatTime(isoString) {
    const date = new Date(isoString)
    const timeString = date.toLocaleTimeString('ru-Ru', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
    return timeString
  }


  async init() {
    try {
      await this.loadWeatherData()
      this.render()
    } catch (error) {
      console.error('Ошибка загрузки данных погоды:', error)
    }
  }

  render() {
    if (!this.weatherData) return

    this.rootElement.innerHTML = `
      <div class="weather-today__main">
        <div class="weather-today__header">
          <h2 class="weather-today__city">${this.weatherData.city}</h2>
          <p class="weather-today__date">
            <time datetime="2024-01-06">${this.formatRussianDate(this.weatherData.date.current)}</time>
          </p>
          <p class="weather-today__time">
             <time datetime="">${this.formatTime(this.weatherData.date.current)}</time>
          </p>
        </div>
        <div class="weather-today__temperature">${this.weatherData.currentWeather.temperature}</div>
        <div class="weather-today__other-info">
          <div class="weather-today__other-info-main">
            <svg class="weather-today__icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <use xlink:href="${this.weatherData.currentWeather.condition.src}"></use>
            </svg>
            <span>${this.weatherData.currentWeather.condition.caption}</span>
          </div>
          <p class="weather-today__feels-like">Ощущается как ${this.weatherData.currentWeather.condition.feelTemp}${this.weatherData.currentWeather.init}</p>
        </div>
      </div>
    `

  }
}

export default WeatherCard