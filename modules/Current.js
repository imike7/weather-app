import {
  capitalizeFirstLetter,
  createElement,
  createDetailedCardsIcon,
  createForecastIcon
} from "./utils/utils.js";

import { WEATHER_DATA_PATH, ERROR_MESSAGES } from "./utils/constants.js";

const rootSelector = '[data-js-weather-current]'

class Current {
  static pressureStates = {
    highPressureDescription: 'Повышенное',
    lowPressureDescription: 'Пониженное',
    normalPressureDescription: 'Нормальное'
  }

  static visibilityStates = {
    goodVisibilityDescription: 'Хорошая',
    normalVisibilityDescription: 'Нормальная',
    poorVisibilityDescription: 'Плохая'
  }

  static textTemplates = {
    feelsLike: 'Ощущается как',
    timePassedTextTemplate: 'Прошло',
    timeLeftTextTemplate: 'Осталось',
  }

  static thresholds = {
    pressureHighBreakpoint: 760,
    pressureLowBreakpoint: 750,
    visibilityGoodBreakpoint: 30,
    visibilityNormalBreakpoint: 10
  }

  static windDirections = {
    north: 'Северный',
    northEast: 'Северо-восточный',
    east: 'Восточный',
    southEast: 'Юго-восточный',
    south: 'Южный',
    southWest: 'Юго-западный',
    west: 'Западный',
    northWest: 'Северо-западный'
  }

  static dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  });

  static timeFormatter = new Intl.DateTimeFormat('ru-RU', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false
  });

  static formatDate(isoString) {
    try {
      const date = new Date(isoString);
      const formatedDate =  Current.dateFormatter.format(date);
      return capitalizeFirstLetter(formatedDate);
    } catch (error) {
      console.error(ERROR_MESSAGES.dateFormatError, error);
    }
  }

  static formatTime(isoString) {
    if (!isoString) return ERROR_MESSAGES.timeDefault

    try {
      const date = new Date(isoString)
      // replace - это фикс для firefox
      return Current.timeFormatter.format(date).replace(/^0/, '');
    } catch (error) {
      console.error(ERROR_MESSAGES.timeFormatError, error)
    }
  }

  selectors = {
    root: rootSelector,
    mainCard: '[data-js-weather-main]',
    cards: '[data-js-cards]'
  };

  dataTypes = {
    humidity: 'humidity',
    pressure: 'barometr',
    visibility: 'visibility',
    sunrise: 'sunrise',
    sunset: 'sunset',
    wind: 'wind'
  };

  detailLabels = {
    humidity: 'Влажность',
    barometr: 'Давление',
    visibility: 'Видимость',
    sunrise: 'Рассвет',
    sunset: 'Закат',
    wind: 'Сила ветра'
  }

  static async create() {
    const instance = new Current();
    await instance.init();
    return instance;
  }

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root)
    if (!this.rootElement) {
      throw new Error (`${ERROR_MESSAGES.missingElementError} : ${this.selectors.root}`)
    }

    this.mainCardElement = this.rootElement.querySelector(this.selectors.mainCard)
    this.cardsContainerElement = this.rootElement.querySelector(this.selectors.cards)

    this.weatherData = null;

    const missingElements = []
    if (!this.mainCardElement) missingElements.push(this.selectors.mainCard)
    if (!this.cardsContainerElement) missingElements.push(this.selectors.cards)

    if (missingElements.length > 0) {
      throw new Error(`${ERROR_MESSAGES.missingElementError}: ${missingElements.join(', ')}`)
    }
  }

  async fetchWeatherData() {
    const response = await fetch(WEATHER_DATA_PATH)
    if (!response.ok) {
      throw new Error(ERROR_MESSAGES.dataLoadError)
    }
    return response.json()
  }

  renderMainCard(userInfo, fragment) {
    fragment.appendChild(this.createMainCard(userInfo))
  }

  renderDetailedCards(detailedInfo) {
    const fragment = document.createDocumentFragment();

    detailedInfo
      .filter(item => item && typeof item === 'object')
      .forEach(dataItem => {
        const card = this.createDetailedCard(dataItem);
        if (card) fragment.appendChild(card);
      });

    this.cardsContainerElement.replaceChildren();

    this.cardsContainerElement.appendChild(fragment);
  }

  createMainCard(userInfo) {
    const { city, date, temp, unit, icon, text, feelsLike } = userInfo;

    const innerContainer = createElement('div', 'main-card__inner')
    const header = createElement('div', 'main-card__header')
    const mainCity = createElement('h2', 'main-card__city', city);
    const datePara = createElement('p', 'main-card__date');

    const dateTime = createElement(
      'time',
      'main-card__date',
      Current.formatDate(date),
      {'datetime': date}
    );
    datePara.appendChild(dateTime);

    const timePara = createElement('p', 'main-card__time');
    const timeElement = createElement(
      'time',
      null,
      Current.formatTime(date),
      {'datetime': date}
    );
    timePara.appendChild(timeElement);

    header.append(mainCity, datePara, timePara);

    const tempPara = createElement(
      'p',
      'main-card__temperature',
      `${temp}${unit}`
    );

    const otherInfo = createElement('div', 'main-card__other-info')
    const otherInfoMain = createElement('div', 'main-card__other-info-main')
    const svgIcon = createForecastIcon(icon, '24', 'main-card__icon')
    const conditionSpan = createElement('span', null, text)

    otherInfoMain.append(svgIcon, conditionSpan);

    const feelsLikeParagraph = createElement(
      'p',
      'main-card__feels-like',
      `${Current.textTemplates.feelsLike} ${feelsLike}${unit}`
    );

    otherInfo.append(otherInfoMain, feelsLikeParagraph);
    innerContainer.append(header, tempPara, otherInfo);

    return innerContainer;
  }

  createDetailedCard(dataItem) {
    const { type, direction, value, unit, visualization, description } = dataItem

    const card = createElement('li', 'cards__item');
    const cardInner = createElement('div', 'cards__inner');
    const cardValues = createElement('div', "cards__values");

    const header = createElement(
      'h3',
      'cards__header',
      this.detailLabels[type] || type
    );

    let iconElement;
    if (type === this.dataTypes.wind) {
      const windDegrees = direction || 0;
      iconElement = this.createWindIcon(windDegrees);
    } else {
      iconElement = createDetailedCardsIcon(type, '32', 'cards__icon');
    }

    const output = createElement(
      'output',
      'cards__value',
      null,
      {
        'role': 'status',
        'name': 'visualization-value'
      }
    );

    let valueText;
    if (type === this.dataTypes.sunrise || type === this.dataTypes.sunset) {
      valueText = Current.formatTime(value);
    } else {
      valueText = value;
    }

    output.textContent = valueText + (unit ? ' ' + unit : "");

    cardValues.append(header, iconElement, output);

    const footerDiv = createElement('div', 'cards__footer');

    if (visualization) {
      const { min, max, value, style } = visualization;

      const visualizationContainer = createElement(
        'div',
        `cards__visualization-container`,
        null,
        {
          'role': 'progressbar',
          'aria-valuemin': min,
          'aria-valuemax': max,
          'aria-valuenow': value,
          'aria-valuetext': `Диапазон от ${min} до ${max}. Текущее значение ${value}`,
          'data-min': min.toString(),
          'data-max': max.toString(),
          'data-value': value.toString()
        }
      )

      const visualizationTrack = createElement('div', `cards__visualization-track cards__visualization-track--${style}`)
      const visualizationThumb = createElement('div', 'cards__visualization-thumb')

      let trackPositionInPercents

      if (value > dataItem.max) {
        trackPositionInPercents = '100%'
      } else if (value < min) {
        trackPositionInPercents = '0%'
      } else {
        // trackPositionInPercents = `${(value * 100 / max).toString()}%`
        trackPositionInPercents = `${((value - min) * 100 / (max - min)).toString()}%`
      }

      // позиция бегунков
      visualizationThumb.style.left = trackPositionInPercents
      // позиция прозрачной маски под бегунками
      visualizationTrack.style.setProperty('--thumb-position', `${trackPositionInPercents}`);

      visualizationContainer.append(visualizationTrack, visualizationThumb)

      footerDiv.appendChild(visualizationContainer);
    }

    const descriptionSpan = createElement('span', 'cards__description');

    switch(type) {
      case this.dataTypes.pressure:
        descriptionSpan.textContent = this.getPressureText(value);
        break;

      case this.dataTypes.visibility:
        descriptionSpan.textContent = this.getVisibilityText(value);
        break;

      case this.dataTypes.wind:
        const windDegrees = direction || 0;
        descriptionSpan.textContent = this.getWindDescription(windDegrees);
        break;

      case this.dataTypes.sunrise:
      case this.dataTypes.sunset:
        descriptionSpan.textContent = this.getTimeDescription(dataItem);
        break;

      default:
        if (Array.isArray(description)) {
          description.forEach(item => {
            const itemSpan = document.createElement('span');
            itemSpan.textContent = item;
            descriptionSpan.appendChild(itemSpan);
            if (item !== description[description.length - 1]) {
              descriptionSpan.appendChild(document.createTextNode(' '));
            }
          });
        } else {
          descriptionSpan.textContent = description;
        }
    }

    footerDiv.appendChild(descriptionSpan);
    cardInner.append(cardValues, footerDiv);
    card.appendChild(cardInner);

    return card;
  }

  createWindIcon(degrees) {
    const adjustedDegrees = degrees + 45;
    const svg = createDetailedCardsIcon('north-west', '32', 'cards__icon--wind');
    svg.style.transform = `rotate(${adjustedDegrees}deg)`;
    svg.style.transformOrigin = '1rem 1rem';
    return svg;
  }

  calculateTimeDifference(endTime) {
    if (!this.weatherData) return ERROR_MESSAGES.timeDefault

    const start = new Date(this.weatherData.date)
    const end = new Date(endTime)
    const diffMs = Math.abs(end - start)

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  getTimeDescription(dataItem) {
    const { description, type, value } = dataItem;
    const { sunrise, sunset } = this.dataTypes

    if (!this.weatherData) return description;

    const currentTime = new Date(this.weatherData.date);
    const eventTime = new Date(value);

    if (type === sunrise) {
      return this.formatSunriseStatus(currentTime, eventTime);
    }

    if (type === sunset) {
      return this.formatSunsetStatus(currentTime, eventTime);
    }

    return description;
  }

  getWindDescription(degrees) {
    const {
      north,
      northEast,
      east,
      southEast,
      south,
      southWest,
      west,
      northWest
    } = Current.windDirections

    const directions = [
      { range: [337.5, 22.5], value: north },
      { range: [22.5, 67.5], value: northEast },
      { range: [67.5, 112.5], value: east },
      { range: [112.5, 157.5], value: southEast },
      { range: [157.5, 202.5], value: south },
      { range: [202.5, 247.5], value: southWest },
      { range: [247.5, 292.5], value: west },
      { range: [292.5, 337.5], value: northWest }
    ];

    const direction = directions.find(({ range: [min, max] }) => {
      if (min > max) {
        return degrees >= min || degrees < max;
      }
      return degrees >= min && degrees < max;
    });

    return direction?.value || ERROR_MESSAGES.windDefault;
  }

  formatSunriseStatus(currentTime, sunriseTime) {
    const { timeLeftTextTemplate, timePassedTextTemplate } = Current.textTemplates

    const isBeforeSunrise = currentTime < sunriseTime;
    const timePhrase = isBeforeSunrise ? timeLeftTextTemplate : timePassedTextTemplate;
    const timeDifference = this.calculateTimeDifference(sunriseTime);

    return `${timePhrase} ${timeDifference}`;
  }

  formatSunsetStatus(currentTime, sunsetTime) {
    const sunriseTime = this.getSunriseTime();
    const isNightTime = currentTime < sunriseTime;

    if (isNightTime) {
      const timePassed = this.calculateTimeDifference(sunsetTime);
      return `${Current.textTemplates.timePassedTextTemplate} ${timePassed}`;
    }

    const isBeforeSunset = currentTime < sunsetTime;
    const timePhrase = isBeforeSunset ? Current.textTemplates.timeLeftTextTemplate : Current.textTemplates.timePassedTextTemplate;
    const timeDifference = this.calculateTimeDifference(sunsetTime);

    return `${timePhrase} ${timeDifference}`;
  }

  getSunriseTime() {
    const sunriseData = this.weatherData.details.find(item =>
      item.type === this.dataTypes.sunrise
    );
    if (!sunriseData) {
      console.error(ERROR_MESSAGES.missingElementError);
      return new Date();
    }
    return new Date(sunriseData.value);
  }

  getPressureText(pressure) {
    const {
      pressureHighBreakpoint,
      pressureLowBreakpoint
    } = Current.thresholds

    const {
      highPressureDescription,
      lowPressureDescription,
      normalPressureDescription
    } = Current.pressureStates

    if (pressure > pressureHighBreakpoint) return highPressureDescription
    if (pressure < pressureLowBreakpoint) return lowPressureDescription
    return normalPressureDescription
  }

  getVisibilityText(visibility) {
  const {
    visibilityGoodBreakpoint,
    visibilityNormalBreakpoint
  } = Current.thresholds

  const {
    goodVisibilityDescription,
    normalVisibilityDescription,
    poorVisibilityDescription
  } = Current.visibilityStates

    if (visibility >= visibilityGoodBreakpoint) return goodVisibilityDescription
    if (visibility >= visibilityNormalBreakpoint) return normalVisibilityDescription
    return poorVisibilityDescription
  }

  async init() {
    try {
      this.weatherData = await this.fetchWeatherData()
      const mainFragment = document.createDocumentFragment()

      this.renderMainCard(this.weatherData, mainFragment)
      this.mainCardElement.appendChild(mainFragment)

      this.renderDetailedCards(this.weatherData.details)
    } catch (error) {
      console.error(ERROR_MESSAGES.dataLoadError, error)
    }
  }
}

export default Current