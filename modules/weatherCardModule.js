import weatherDetails from '../data/weatherData.js';

const selectors = {
  cards: document.querySelectorAll('[data-js-card]'),
  cardValue: '[data-js-card-value]',
  cardHeader: '[data-js-card-header]'
};

const states = {
  humidity: 'влажность',
  pressure: 'давление',
  visibility: 'видимость',
  sunrise: 'рассвет',
  sunset: 'закат',
  wind: 'сила ветра',
};

const updateCardData = (card) => {
  const valueElement = card.querySelector(selectors.cardValue);
  const headerElement = card.querySelector(selectors.cardHeader);

  if (!headerElement || !valueElement) {
    console.warn('Не найдены элементы карточки:', card);
    return;
  }

  const detailType = headerElement.textContent.toLowerCase();
  const weatherValue = getWeatherValue(detailType);

  if (weatherValue !== undefined) {
    valueElement.textContent = weatherValue;
  }
};

const getWeatherValue = (detailType) => {
  switch(detailType) {
    case states.humidity:
      return weatherDetails.humidity;
    case states.pressure:
      return weatherDetails.pressure;
    case states.visibility:
      return weatherDetails.visibility;
    case states.sunrise:
      return weatherDetails.sunrise;
    case states.sunset:
      return weatherDetails.sunset;
    case states.wind:
      return weatherDetails.wind;
    default:
      console.warn(`Неизвестный тип данных: ${detailType}`);
      return undefined;
  }
};

export const initWeatherCards = () => {
  if (!selectors.cards.length) {
    console.warn('Карточки погоды не найдены на странице');
    return;
  }

  selectors.cards.forEach(updateCardData);
};