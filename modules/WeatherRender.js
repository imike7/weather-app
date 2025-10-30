const weatherDataPath = 'data/data.json'

class WeatherRender {
  selectors = {
    root: '[data-js-weather-render]',
    mainCard: '[data-js-weather-main]',
    cards: '[data-js-cards]'
  };

  dataTypes = {
    humidity: 'humidity',
    pressure: 'pressure',
    visibility: 'visibility',
    sunrise: 'sunrise',
    sunset: 'sunset',
    wind: 'wind'
  };

  detailLabels = {
    humidity: 'Влажность',
    pressure: 'Давление',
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

  errorMessages = {
    dataLoadError: 'Ошибка загрузки данных погоды:',
    missingElementError: 'Элемент не найден',
    timeFormatError: 'Ошибка форматирования времени:',
    dateformatError: 'Ошибка форматирования даты:',
    timeDefault: '--:--',
    windDefault: 'Неопределенный'
  }

  dateFormatter = new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  });

  timeFormatter = new Intl.DateTimeFormat('ru-RU', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: false,
  });

  static async create() {
    const instance = new WeatherRender();
    await instance.init();
    return instance;
  }

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root)
    if (!this.rootElement) {
      throw new Error (`${this.errorMessages.missingElementError} : ${this.selectors.root}`)
    }
    this.mainCardElement = this.rootElement.querySelector(this.selectors.mainCard)
    this.cardsContainerElement = this.rootElement.querySelector(this.selectors.cards)
    this.weatherData = null;
    if (!this.rootElement || !this.mainCardElement || !this.cardsContainerElement) {
      throw new Error (this.errorMessages.missingElementError)
    }
  }

  async loadWeatherData() {
    const response = await fetch(weatherDataPath)
    if (!response.ok) {
      throw new Error(this.errorMessages.dataLoadError)
    }
    return response.json()
  }

  capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }

  formatDate(isoString) {
    try {
      const date = new Date(isoString);
      const formatedDate =  this.dateFormatter.format(date);
      return this.capitalizeFirstLetter(formatedDate);
    } catch (error) {
      console.error(this.errorMessages.dateformatError, error);
    }
  }

  formatTime(isoString) {
    if (!isoString) return this.errorMessages.timeDefault

    try {
      const date = new Date(isoString)
      return this.timeFormatter.format(date);
    } catch (error) {
      console.error(this.errorMessages.timeFormatError, error)
    }
  }

  createMainCard(userInfo) {
    const divElement = document.createElement('div');
    divElement.className = 'main-card__inner';

    const header = document.createElement('div');
    header.className = 'main-card__header';

    const city = document.createElement('h2');
    city.className = 'main-card__city';
    city.textContent = userInfo.city;

    const datePara = document.createElement('p');
    datePara.className = 'main-card__date';
    const dateTime = document.createElement('time');
    dateTime.setAttribute('datetime', userInfo.date);
    dateTime.textContent = this.formatDate(userInfo.date);
    datePara.appendChild(dateTime);

    const timePara = document.createElement('p');
    timePara.className = 'main-card__time';
    const timeElement = document.createElement('time');
    timeElement.setAttribute('datetime', userInfo.date);
    timeElement.textContent = this.formatTime(userInfo.date);
    timePara.appendChild(timeElement);

    header.appendChild(city);
    header.appendChild(datePara);
    header.appendChild(timePara);

    const tempPara = document.createElement('p');
    tempPara.className = 'main-card__temperature';
    tempPara.textContent = `${userInfo.temp}${userInfo.unit}`;

    const otherInfo = document.createElement('div');
    otherInfo.className = 'main-card__other-info';

    const otherInfoMain = document.createElement('div');
    otherInfoMain.className = 'main-card__other-info-main';

    const svgIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgIcon.setAttribute('class',  'main-card__icon');
    svgIcon.setAttribute('viewBox', '0 0 24 24');
    svgIcon.setAttribute('width', '24');
    svgIcon.setAttribute('height', '24');
    svgIcon.setAttribute('aria-hidden', 'true');

    const useElement = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    useElement.setAttribute('href', userInfo.icon);
    svgIcon.appendChild(useElement);

    const conditionSpan = document.createElement('span');
    conditionSpan.textContent = userInfo.text;

    otherInfoMain.appendChild(svgIcon);
    otherInfoMain.appendChild(conditionSpan);

    const feelsLike = document.createElement('p');
    feelsLike.className = 'main-card__feels-like';
    feelsLike.textContent = `${this.textTemplates.feelsLike} ${userInfo.feelsLike}${userInfo.unit}`;

    otherInfo.appendChild(otherInfoMain);
    otherInfo.appendChild(feelsLike);

    divElement.appendChild(header);
    divElement.appendChild(tempPara);
    divElement.appendChild(otherInfo);

    return divElement;
  }

  calculateTimeDifference(endTime) {
    if (!this.weatherData) return this.errorMessages.timeDefault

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
      return this.getSunriseDescription(currentTime, eventTime);
    }

    if (dataItem.type === this.dataTypes.sunset) {
      return this.getSunsetDescription(currentTime, eventTime);
    }

    return dataItem.description;
  }

  getSunriseDescription(currentTime, sunriseTime) {
    const isBeforeSunrise = currentTime < sunriseTime;
    const timePhrase = isBeforeSunrise ? this.textTemplates.timeLeft : this.textTemplates.timePassed;
    const timeDifference = this.calculateTimeDifference(sunriseTime);

    return `${timePhrase} ${timeDifference}`;
  }

  getSunsetDescription(currentTime, sunsetTime) {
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
      console.error(this.errorMessages.missingElementError);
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

    return direction?.value || this.errorMessages.windDefault;
  }

  createSVGIcon(iconName, className = '', attributes = {}) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', `cards__icon ${className}`.trim());
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('width', '32');
    svg.setAttribute('height', '32');
    svg.setAttribute('aria-hidden', 'true');

    Object.entries(attributes).forEach(([key, value]) => {
      svg.setAttribute(key, value);
    });

    const useElement = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    useElement.setAttribute('href', `images/general.svg#${iconName}`);
    svg.appendChild(useElement);

    return svg;
  }

  createWindIcon(degrees) {
    const adjustedDegrees = degrees + 45;
    const svg = this.createSVGIcon('wind', 'cards__icon--wind');
    svg.style.transform = `rotate(${adjustedDegrees}deg)`;
    svg.style.transformOrigin = '1rem 1rem';
    return svg;
  }

  createDetailedCard(dataItem) {
    const card = document.createElement('li');
    card.className = "cards__item";

    const cardInner = document.createElement('div');
    cardInner.className = "cards__inner";

    const valuesDiv = document.createElement('div');
    valuesDiv.className = "cards__values";

    const header = document.createElement('h3');
    header.className = "cards__header";
    header.textContent = this.detailLabels[dataItem.type] || dataItem.type;

    let iconElement;
    if (dataItem.type === this.dataTypes.wind) {
      const windDegrees = dataItem.direction || 0;
      iconElement = this.createWindIcon(windDegrees);
    } else {
      iconElement = this.createSVGIcon(dataItem.type);
    }

    const output = document.createElement('output');
    output.className = "cards__value";
    output.setAttribute('role', 'status');
    output.setAttribute('name', 'visualization-value');

    let valueText;
    if (dataItem.type === this.dataTypes.sunrise || dataItem.type === this.dataTypes.sunset) {
      valueText = this.formatTime(dataItem.value);
    } else {
      valueText = dataItem.value;
    }

    output.textContent = valueText + (dataItem.unit ? ' ' + dataItem.unit : "");

    valuesDiv.appendChild(header);
    valuesDiv.appendChild(iconElement);
    valuesDiv.appendChild(output);

    const footerDiv = document.createElement('div');
    footerDiv.className = "cards__footer";

    if (dataItem.visualization) {
      const visualizationInput = document.createElement('input');
      visualizationInput.className = `cards__visualization cards__visualization--${dataItem.visualization.style}`;
      visualizationInput.type = "range";
      visualizationInput.min = dataItem.visualization.min.toString();
      visualizationInput.max = dataItem.visualization.max.toString();
      visualizationInput.value = dataItem.visualization.value.toString();
      visualizationInput.disabled = true;
      visualizationInput.style.setProperty('--center-circle', dataItem.visualization.value.toString());
      footerDiv.appendChild(visualizationInput);
    }

    const descriptionSpan = document.createElement('span');
    descriptionSpan.className = "cards__description";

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

    cardInner.appendChild(valuesDiv);
    cardInner.appendChild(footerDiv);
    card.appendChild(cardInner);

    return card;
  }

  renderUser(userInfo, fragment) {
    fragment.appendChild(this.createMainCard(userInfo))
  }

  renderCards(detailedInfo) {
    const fragment = document.createDocumentFragment();

    detailedInfo
      .filter(item => item && typeof item === 'object')
      .forEach(dataItem => {
        const card = this.createDetailedCard(dataItem);
        if (card) fragment.appendChild(card);
      });

    while (this.cardsContainerElement.firstChild) {
      this.cardsContainerElement.removeChild(this.cardsContainerElement.firstChild);
    }

    this.cardsContainerElement.appendChild(fragment);
  }

  async init() {
    try {
      this.weatherData = await this.loadWeatherData()
      const mainFragment = document.createDocumentFragment()

      this.renderUser(this.weatherData, mainFragment)
      this.mainCardElement.appendChild(mainFragment)

      this.renderCards(this.weatherData.details)
    } catch (error) {
      console.error(this.errorMessages.dataLoadError, error)
    }
  }
}

export default WeatherRender