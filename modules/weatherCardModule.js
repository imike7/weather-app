import weatherDetails from '../data/weatherData.js';

const selectors = {
  cards: document.querySelectorAll('[data-js-card]'),
  cardValue: '[data-js-card-value]',
  cardHeader: '[data-js-card-header]',
  cardProgress: '[data-js-card-progress]',
  timeAfterSunrise: '[data-js-time-after-sunrise]',
  timeBeforeSunset: '[data-js-time-before-sunset]'
};

const formatUnit = (unit) => {
  const unitMap = {
    'km': 'км',
    'm/s': 'м/с',
  };
  return unitMap[unit] || unit;
};

const unitMap = {
  'влажность': ` ${formatUnit(weatherDetails.units.humidity)}`,
  'давление': '',
  'видимость': ` ${formatUnit(weatherDetails.units.visibility)}`,
  'рассвет': '',
  'закат': '',
  'сила ветра': ` ${formatUnit(weatherDetails.units.wind)}`
};

const valueMap = {
  'влажность': weatherDetails.humidity,
  'давление': weatherDetails.pressure,
  'видимость': weatherDetails.visibility,
  'рассвет': weatherDetails.sunrise,
  'закат': weatherDetails.sunset,
  'сила ветра': weatherDetails.wind
};

// Конфигурация для ползунков
const progressConfig = {
  'влажность': {
    min: 0,
    max: 100,
    getValue: (value) => value
  },
  'давление': {
    min: 0,
    max: 1000,
    getValue: (value) => value
  },
  'видимость': {
    min: 0,
    max: 100,
    getValue: (value) => value
  },
};

// Функция для форматирования времени в формат "Ч:ММ"
const formatTime = (dateString) => {
  try {
    const date = new Date(dateString);
    const hours = date.getHours();
    const minutes = date.getMinutes();

    // Форматируем минуты с ведущим нулем, часы - без
    return `${hours}:${String(minutes).padStart(2, '0')}`;
  } catch (error) {
    return dateString;
  }
};

// Функция для расчета разницы во времени в формате "ЧЧ:ММ"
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

// Функция для обновления ползунка
const updateProgressInput = (card, detailType, value) => {
  const progressInput = card.querySelector(selectors.cardProgress);

  if (!progressInput) return;

  const config = progressConfig[detailType];

  if (config) {
    progressInput.min = config.min;
    progressInput.max = config.max;
    progressInput.value = config.getValue(value);

    // Обновляем CSS переменную для позиции ползунка (для маски)
    const percent = ((progressInput.value - progressInput.min) /
      (progressInput.max - progressInput.min)) * 100;

    progressInput.style.setProperty('--thumb-position', `${percent}%`);
  }
};

// Функция для обновления времени после рассвета
const updateTimeAfterSunrise = (card) => {
  const timeElement = card.querySelector(selectors.timeAfterSunrise);
  if (!timeElement) return;

  const timePassed = getTimeDifference(weatherDetails.sunrise, weatherDetails.time);
  timeElement.textContent = `Прошло: ${timePassed}`;
};

// Функция для обновления времени до заката
const updateTimeBeforeSunset = (card) => {
  const timeElement = card.querySelector(selectors.timeBeforeSunset);
  if (!timeElement) return;

  const timeLeft = getTimeDifference(weatherDetails.time, weatherDetails.sunset);
  timeElement.textContent = `Осталось: ${timeLeft}`;
};

const updateCardData = (card) => {
  const valueElement = card.querySelector(selectors.cardValue);
  const headerElement = card.querySelector(selectors.cardHeader);

  if (!headerElement || !valueElement) {
    console.warn('Не найдены элементы карточки:', card);
    return;
  }

  const detailType = headerElement.textContent.toLowerCase();

  if (valueMap[detailType] === undefined) {
    console.warn(`Неизвестный тип данных: ${detailType}`);
    return;
  }

  let value = valueMap[detailType];
  const unit = unitMap[detailType] || '';

  // Обновляем ползунок
  if (detailType !== 'рассвет' && detailType !== 'закат') {
    updateProgressInput(card, detailType, value);
  }

  // Обновляем дополнительную информацию для рассвета и заката
  if (detailType === 'рассвет') {
    updateTimeAfterSunrise(card);
    value = formatTime(value);
  } else if (detailType === 'закат') {
    updateTimeBeforeSunset(card);
    value = formatTime(value);
  }

  valueElement.textContent = `${value}${unit}`;
};

export const initWeatherCards = () => {
  if (!selectors.cards.length) {
    console.warn('Карточки погоды не найдены на странице');
    return;
  }

  selectors.cards.forEach(updateCardData);
};