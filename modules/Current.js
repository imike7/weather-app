import {
  capitalizeFirstLetter, createElement,
  createDetailedCardsIcon, createForecastIcon
} from "./utils/utils.js";
import { WEATHER_DATA_PATH, ERROR_MESSAGES } from "./utils/constants.js";

const rootSelector = '[data-js-weather-current]'

class Current {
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

  pressureStates = {
    high: 'Повышенное',
    low: 'Пониженное',
    normal: 'Нормальное'
  }

  visibilityStates = {
    good: 'Хорошая',
    normal: 'Нормальная',
    poor: 'Плохая'
  }

  textTemplates = {
    feelsLike: 'Ощущается как',
    timePassed: 'Прошло',
    timeLeft: 'Осталось',
  }

  thresholds = {
    pressureHigh: 760,
    pressureLow: 750,
    visibilityGood: 30,
    visibilityNormal: 10
  }

  windDirections = {
    north: 'Северный',
    northEast: 'Северо-восточный',
    east: 'Восточный',
    southEast: 'Юго-восточный',
    south: 'Южный',
    southWest: 'Юго-западный',
    west: 'Западный',
    northWest: 'Северо-западный'
  }

  dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  });

  timeFormatter = new Intl.DateTimeFormat('ru-RU', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false
  });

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
    const innerContainer = createElement('div', 'main-card__inner')
    const header = createElement('div', 'main-card__header')
    const city = createElement('h2', 'main-card__city', userInfo.city);
    const datePara = createElement('p', 'main-card__date');

    const dateTime = createElement(
      'time',
      'main-card__date',
      this.formatDate(userInfo.date),
      {'datetime': userInfo.date}
    );
    datePara.appendChild(dateTime);

    const timePara = createElement('p', 'main-card__time');
    const timeElement = createElement(
      'time',
      null,
      this.formatTime(userInfo.date),
      {'datetime': userInfo.date}
    );
    timePara.appendChild(timeElement);

    header.append(city, datePara, timePara);

    const tempPara = createElement(
      'p',
      'main-card__temperature',
      `${userInfo.temp}${userInfo.unit}`
    );

    const otherInfo = createElement('div', 'main-card__other-info')
    const otherInfoMain = createElement('div', 'main-card__other-info-main')
    const svgIcon = createForecastIcon(userInfo.icon, '24', 'main-card__icon')
    const conditionSpan = createElement('span', null, userInfo.text)

    otherInfoMain.append(svgIcon, conditionSpan);

    const feelsLike = createElement(
      'p',
      'main-card__feels-like',
      `${this.textTemplates.feelsLike} ${userInfo.feelsLike}${userInfo.unit}`
    );

    otherInfo.append(otherInfoMain, feelsLike);
    innerContainer.append(header, tempPara, otherInfo);

    return innerContainer;
  }

  createDetailedCard(dataItem) {
    const card = createElement('li', 'cards__item');
    const cardInner = createElement('div', 'cards__inner');
    const cardValues = createElement('div', "cards__values");

    const header = createElement(
      'h3',
      'cards__header',
      this.detailLabels[dataItem.type] || dataItem.type
    );

    let iconElement;
    if (dataItem.type === this.dataTypes.wind) {
      const windDegrees = dataItem.direction || 0;
      iconElement = this.createWindIcon(windDegrees);
    } else {
      iconElement = createDetailedCardsIcon(dataItem.type, '32', 'cards__icon');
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
    if (dataItem.type === this.dataTypes.sunrise || dataItem.type === this.dataTypes.sunset) {
      valueText = this.formatTime(dataItem.value);
    } else {
      valueText = dataItem.value;
    }

    output.textContent = valueText + (dataItem.unit ? ' ' + dataItem.unit : "");

    cardValues.append(header, iconElement, output);

    const footerDiv = createElement('div', 'cards__footer');

    if (dataItem.visualization) {
      const visualizationContainer = createElement(
        'div',
        `cards__visualization-container`,
        null,
        {
          'role': 'progressbar',
          'aria-valuemin': dataItem.visualization.min,
          'aria-valuemax': dataItem.visualization.max,
          'aria-valuenow': dataItem.visualization.value,
          'aria-valuetext': `Диапазон от ${dataItem.visualization.min} до ${dataItem.visualization.max}. Текущее значение ${dataItem.visualization.value}`,
          'data-min': dataItem.visualization.min.toString(),
          'data-max': dataItem.visualization.max.toString(),
          'data-value': dataItem.visualization.value.toString()
        }
      )

      const visualizationTrack = createElement('div', `cards__visualization-track cards__visualization-track--${dataItem.visualization.style}`)
      const visualizationThumb = createElement('div', 'cards__visualization-thumb')

      let trackPositionInPercents = ''

      if (dataItem.visualization.value > dataItem.visualization.max) {
        trackPositionInPercents = '100%'
      } else if (dataItem.visualization.value < dataItem.visualization.min) {
        trackPositionInPercents = '0%'
      } else {
        trackPositionInPercents = `${(dataItem.visualization.value * 100 / dataItem.visualization.max).toString()}%`
      }

      // позиция бегунков
      visualizationThumb.style.left = trackPositionInPercents
      // позиция прозрачной маски под бегунками
      visualizationTrack.style.setProperty('--thumb-position', `${trackPositionInPercents}`);

      visualizationContainer.appendChild(visualizationTrack)
      visualizationContainer.appendChild(visualizationThumb)

      footerDiv.appendChild(visualizationContainer);
    }

    const descriptionSpan = createElement('span', 'cards__description');

    switch(dataItem.type) {
      case this.dataTypes.pressure:
        descriptionSpan.textContent = this.getPressureText(dataItem.value);
        break;

      case this.dataTypes.visibility:
        descriptionSpan.textContent = this.getVisibilityText(dataItem.value);
        break;

      case this.dataTypes.wind:
        const windDegrees = dataItem.direction || 0;
        descriptionSpan.textContent = this.getWindDescription(windDegrees);
        break;

      case this.dataTypes.sunrise:
      case this.dataTypes.sunset:
        descriptionSpan.textContent = this.getTimeDescription(dataItem);
        break;

      default:
        if (Array.isArray(dataItem.description)) {
          dataItem.description.forEach(item => {
            const itemSpan = document.createElement('span');
            itemSpan.textContent = item;
            descriptionSpan.appendChild(itemSpan);
            if (item !== dataItem.description[dataItem.description.length - 1]) {
              descriptionSpan.appendChild(document.createTextNode(' '));
            }
          });
        } else {
          descriptionSpan.textContent = dataItem.description;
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

  formatDate(isoString) {
    try {
      const date = new Date(isoString);
      const formatedDate =  this.dateFormatter.format(date);
      return capitalizeFirstLetter(formatedDate);
    } catch (error) {
      console.error(ERROR_MESSAGES.dateFormatError, error);
    }
  }

  formatTime(isoString) {
    if (!isoString) return ERROR_MESSAGES.timeDefault

    try {
      const date = new Date(isoString)
      // replace - это фикс для firefox
      return this.timeFormatter.format(date).replace(/^0/, '');
    } catch (error) {
      console.error(ERROR_MESSAGES.timeFormatError, error)
    }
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
    if (!this.weatherData) return dataItem.description;

    const currentTime = new Date(this.weatherData.date);
    const eventTime = new Date(dataItem.value);

    if (dataItem.type === this.dataTypes.sunrise) {
      return this.formatSunriseStatus(currentTime, eventTime);
    }

    if (dataItem.type === this.dataTypes.sunset) {
      return this.formatSunsetStatus(currentTime, eventTime);
    }

    return dataItem.description;
  }

  formatSunriseStatus(currentTime, sunriseTime) {
    const isBeforeSunrise = currentTime < sunriseTime;
    const timePhrase = isBeforeSunrise ? this.textTemplates.timeLeft : this.textTemplates.timePassed;
    const timeDifference = this.calculateTimeDifference(sunriseTime);

    return `${timePhrase} ${timeDifference}`;
  }

  formatSunsetStatus(currentTime, sunsetTime) {
    const sunriseTime = this.getSunriseTime();
    const isNightTime = currentTime < sunriseTime;

    if (isNightTime) {
      const timePassed = this.calculateTimeDifference(sunsetTime);
      return `${this.textTemplates.timePassed} ${timePassed}`;
    }

    const isBeforeSunset = currentTime < sunsetTime;
    const timePhrase = isBeforeSunset ? this.textTemplates.timeLeft : this.textTemplates.timePassed;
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
    if (pressure > this.thresholds.pressureHigh) return this.pressureStates.high
    if (pressure < this.thresholds.pressureLow) return this.pressureStates.low
    return this.pressureStates.normal
  }

  getVisibilityText(visibility) {
    if (visibility >= this.thresholds.visibilityGood) return this.visibilityStates.good
    if (visibility >= this.thresholds.visibilityNormal) return this.visibilityStates.normal
    return this.visibilityStates.poor
  }

  getWindDescription(degrees) {
    const directions = [
      { range: [337.5, 22.5], value: this.windDirections.north },
      { range: [22.5, 67.5], value: this.windDirections.northEast },
      { range: [67.5, 112.5], value: this.windDirections.east },
      { range: [112.5, 157.5], value: this.windDirections.southEast },
      { range: [157.5, 202.5], value: this.windDirections.south },
      { range: [202.5, 247.5], value: this.windDirections.southWest },
      { range: [247.5, 292.5], value: this.windDirections.west },
      { range: [292.5, 337.5], value: this.windDirections.northWest }
    ];

    const direction = directions.find(({ range: [min, max] }) => {
      if (min > max) {
        return degrees >= min || degrees < max;
      }
      return degrees >= min && degrees < max;
    });

    return direction?.value || ERROR_MESSAGES.windDefault;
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