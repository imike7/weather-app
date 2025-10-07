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
const meteoData = 'data/data.json'

class WeatherRender {
  selectors = {
    root: '[data-js-weather-render]',
    mainCard: '[data-js-weather-main]',
    cards: '[data-js-weather-cards]'
  };

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root)
    this.mainCardElement = this.rootElement.querySelector(this.selectors.mainCard)
    this.cardsContainerElement = this.rootElement.querySelector(this.selectors.cards)
    this.weatherData = null;
    this.init()
  }

  async loadWeatherData() {
    const response = await fetch(meteoData)
    if (!response.ok) {
      throw new Error('Failed to load weather data')
    }
    return response.json()
  }

  formatDate(isoString) {
    const date = new Date(isoString);

    const formatedDate =  new Intl.DateTimeFormat('ru-RU', {
      weekday: 'long',
      day: '2-digit',
      month: 'long'
    }).format(date);

    return formatedDate.charAt(0).toUpperCase() + formatedDate.slice(1);
  }

  formatTime(isoString) {
    const date = new Date(isoString)
    return date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  }

  calculateTimeDifference(startTime, endTime) {
    const start = new Date(startTime)
    const end = new Date(endTime)
    const diffMs = end - start

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  getPressureText(pressure) {
    if (pressure > 760) return "Повышенное"
    if (pressure < 750) return "Пониженное"
    return "Нормальное"
  }

  createUserElement(userInfo) {
    const divElement = document.createElement('div');
    divElement.className = 'main-card__inner';
    divElement.innerHTML = `
      <div class="main-card__header">
        <h2 class="main-card__city">${userInfo.city}</h2>
        <p class="main-card__date">
          <time datetime="2024-01-06">${this.formatDate(userInfo.date.current)}</time>
        </p>
        <p class="main-card__time">
           <time datetime="">${this.formatTime(userInfo.date.current)}</time>
        </p>
      </div>
      <p class="main-card__temperature">${userInfo.currentWeather.temperature}${userInfo.currentWeather.init}</p>
      <div class="main-card__other-info">
        <div class="main-card__other-info-main">
          <svg class="main-card__icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <use href="${userInfo.currentWeather.condition.src}"></use>
          </svg>
          <span>${userInfo.currentWeather.condition.caption}</span>
        </div>
        <p class="main-card__feels-like">Ощущается как ${userInfo.currentWeather.condition.feelTemp}${userInfo.currentWeather.init}</p>
    `
    return divElement;
  }

  getVisibilityText(visibility) {
    if (visibility >= 30) return "Хорошая"
    if (visibility >= 10) return "Нормальная"
    return "Плохая"
  }

  createDetailedCard(dataItem) {
    let descriptionFragment = ""
    if (dataItem.description.includes("~@~")) {
      descriptionFragment = dataItem.description.split("~@~").map(item => `<span>${item}</span>`).join("")
    } else {
      descriptionFragment = dataItem.description
    }

    let meteobarFragment = ""
    if (dataItem.meteobar) {
      meteobarFragment = `
        <input
          class="weather-card__meteobar weather-card__meteobar--${dataItem.meteobar.type}"
          type="range"
          min="${dataItem.meteobar.min}"
          max="${dataItem.meteobar.max}"
          value="${dataItem.meteobar.value}"
          disabled
          style="--center-circle: ${dataItem.meteobar.value}"
        >
      `
    }

    const card = document.createElement('li');
    card.className = "weather-card__item"
    card.innerHTML = `
      <div class="weather-card__inner">
        <div class="weather-card__values">
          <h3 class="weather-card__header">${dataItem.title}</h3>
          <svg class="weather-card__icon" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
              <use href="images/general.svg#${dataItem.src}"></use>
          </svg>
          <output
            class="weather-card__value"
            role="status"
            name="meteobar-value"
          >
            ${dataItem.value}
          </output>
        </div>
        <div class="weather-card__footer">
          ${meteobarFragment}
          <span class="weather-card__description">${descriptionFragment}</span>
        </div>
      </div> 
    `
    return card;
  }

  renderUser(userInfo, fragment) {
    fragment.appendChild(this.createUserElement(userInfo))
  }

  renderCards(detailedInfo) {
    const fragment = document.createDocumentFragment();
    detailedInfo.forEach((dataItem) => {
      fragment.appendChild(this.createDetailedCard(dataItem))
    })
    this.cardsContainerElement.innerHTML = ""
    this.cardsContainerElement.appendChild(fragment)
  }

  async init() {
    try {
      const data = await this.loadWeatherData()
      const mainFragment = document.createDocumentFragment()

      this.renderUser(data, mainFragment)
      this.mainCardElement.appendChild(mainFragment)

      this.renderCards(data.detailed)
    } catch (error) {
      console.error('Ошибка загрузки данных погоды:', error)
    }
  }
}

export default WeatherRender