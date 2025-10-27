const meteoData = 'data/data.json'

class WeatherRender {
  selectors = {
    root: '[data-js-weather-render]',
    mainCard: '[data-js-weather-main]',
    cards: '[data-js-cards]'
  };

  weatherTypes = {
    sunrise: 'Рассвет',
    sunset: 'Закат',
    pressure: 'Давление',
    visibility: 'Видимость',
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
    const response = await fetch(meteoData)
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

  createUserElement(userInfo) {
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
    dateTime.setAttribute('datetime', userInfo.date.current);
    dateTime.textContent = this.formatDate(userInfo.date.current);
    datePara.appendChild(dateTime);

    const timePara = document.createElement('p');
    timePara.className = 'main-card__time';
    const timeElement = document.createElement('time');
    timeElement.setAttribute('datetime', userInfo.date.current);
    timeElement.textContent = this.formatTime(userInfo.date.current);
    timePara.appendChild(timeElement);

    header.appendChild(city);
    header.appendChild(datePara);
    header.appendChild(timePara);

    const tempPara = document.createElement('p');
    tempPara.className = 'main-card__temperature';
    tempPara.textContent = `${userInfo.currentWeather.temperature}${userInfo.currentWeather.unit}`;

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
    useElement.setAttribute('href', userInfo.currentWeather.condition.src);
    svgIcon.appendChild(useElement);

    const conditionSpan = document.createElement('span');
    conditionSpan.textContent = userInfo.currentWeather.condition.caption;

    otherInfoMain.appendChild(svgIcon);
    otherInfoMain.appendChild(conditionSpan);

    const feelsLike = document.createElement('p');
    feelsLike.className = 'main-card__feels-like';
    feelsLike.textContent = `${this.textTemplates.feelsLike} ${userInfo.currentWeather.condition.feelTemp}${userInfo.currentWeather.unit}`;

    otherInfo.appendChild(otherInfoMain);
    otherInfo.appendChild(feelsLike);

    divElement.appendChild(header);
    divElement.appendChild(tempPara);
    divElement.appendChild(otherInfo);

    return divElement;
  }

  calculateTimeDifference(endTime) {
    if (!this.weatherData) return this.errorMessages.timeDefault

    const start = new Date(this.weatherData.date.current)
    const end = new Date(endTime)
    const diffMs = Math.abs(end - start)

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  }

  getTimeDescription(dataItem) {
    if (!this.weatherData) return dataItem.description;

    const currentTime = new Date(this.weatherData.date.current);
    const eventTime = new Date(dataItem.value);

    if (dataItem.title === this.weatherTypes.sunrise) {
      return this.getSunriseDescription(currentTime, eventTime);
    }

    if (dataItem.title === this.weatherTypes.sunset) {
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
    const sunriseData = this.weatherData.detailed.find(item =>
      item.title === this.weatherTypes.sunrise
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
    // прибавляем 45 т.к. дефолтная стрелка загружена в положении 315 градусов. Сделано специально, т.к. в противном случае получалось криво.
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
    header.textContent = dataItem.title;

    let iconElement;
    if (dataItem.title === this.weatherTypes.wind) {
      const windDegrees = this.weatherData?.currentWeather?.wind?.deg || 0;
      iconElement = this.createWindIcon(windDegrees);
    } else {
      iconElement = this.createSVGIcon(dataItem.src);
    }

    const output = document.createElement('output');
    output.className = "cards__value";
    output.setAttribute('role', 'status');
    output.setAttribute('name', 'meteobar-value');

    let valueText;
    if (dataItem.title === this.weatherTypes.sunrise || dataItem.title === this.weatherTypes.sunset) {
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

    if (dataItem.meteobar) {
      const meteobarInput = document.createElement('input');
      meteobarInput.className = `cards__meteobar cards__meteobar--${dataItem.meteobar.type}`;
      meteobarInput.type = "range";
      meteobarInput.min = dataItem.meteobar.min.toString();
      meteobarInput.max = dataItem.meteobar.max.toString();
      meteobarInput.value = dataItem.meteobar.value.toString();
      meteobarInput.disabled = true;
      meteobarInput.style.setProperty('--center-circle', dataItem.meteobar.value.toString());
      footerDiv.appendChild(meteobarInput);
    }

    const descriptionSpan = document.createElement('span');
    descriptionSpan.className = "cards__description";

    switch(dataItem.title) {
      case this.weatherTypes.pressure:
        descriptionSpan.textContent = this.getPressureText(dataItem.value);
        break;

      case this.weatherTypes.visibility:
        descriptionSpan.textContent = this.getVisibilityText(dataItem.value);
        break;

      case this.weatherTypes.wind:
        const windDegrees = this.weatherData?.currentWeather?.wind?.deg || 0;
        descriptionSpan.textContent = this.getWindDescription(windDegrees);
        break;

      case this.weatherTypes.sunrise:
      case this.weatherTypes.sunset:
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
      this.weatherData = await this.loadWeatherData()
      const mainFragment = document.createDocumentFragment()

      this.renderUser(this.weatherData, mainFragment)
      this.mainCardElement.appendChild(mainFragment)

      this.renderCards(this.weatherData.detailed)
    } catch (error) {
      console.error(this.errorMessages.dataLoadError, error)
    }
  }
}

export default WeatherRender