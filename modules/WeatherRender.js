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

  errorMessages = {
    dataLoadError: 'Ошибка загрузки данных погоды:',
    missingElementError: 'Элемент не найден',
    timeFormatError: 'Ошибка форматирования времени:',
    dateformatError: 'Ошибка форматирования даты:',
    timeDefault: '--:--',
  }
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

      const formatedDate =  new Intl.DateTimeFormat('ru-RU', {
        weekday: 'long',
        day: '2-digit',
        month: 'long'
      }).format(date);

      return this.capitalizeFirstLetter(formatedDate);
    } catch (error) {
      console.error(this.errorMessages.dateformatError, error);
    }
  }

  formatTime(isoString) {
    if (!isoString) return this.errorMessages.timeDefault

    try {
      const date = new Date(isoString)
      return date.toLocaleTimeString('ru-RU', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: false,
      })
    } catch (error) {
      console.error(this.errorMessages.timeFormatError, error)
    }
  }

  createUserElement(userInfo) {
    const divElement = document.createElement('div');
    divElement.className = 'main-card__inner';
    divElement.innerHTML = `
      <div class="main-card__header">
        <h2 class="main-card__city">${userInfo.city}</h2>
        <p class="main-card__date">
          <time datetime="${userInfo.date.current}">${this.formatDate(userInfo.date.current)}</time>
        </p>
        <p class="main-card__time">
           <time datetime="${userInfo.date.current}">${this.formatTime(userInfo.date.current)}</time>
        </p>
      </div>
      <p class="main-card__temperature">
        ${userInfo.currentWeather.temperature}${userInfo.currentWeather.unit}
      </p>
      <div class="main-card__other-info">
        <div class="main-card__other-info-main">
          <svg 
            class="main-card__icon" 
            viewBox="0 0 24 24" 
            width="24" 
            height="24" 
            aria-hidden="true"
          >
            <use href="${userInfo.currentWeather.condition.src}"></use>
          </svg>
          <span>${userInfo.currentWeather.condition.caption}</span>
        </div>
        <p class="main-card__feels-like">
          ${this.textTemplates.feelsLike} 
          ${userInfo.currentWeather.condition.feelTemp}${userInfo.currentWeather.unit}
        </p>
    `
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
    switch (true) {
      case (degrees >= 337.5 || degrees < 22.5):
        return 'Северный';
      case (degrees >= 22.5 && degrees < 67.5):
        return 'Северо-восточный';
      case (degrees >= 67.5 && degrees < 112.5):
        return 'Восточный';
      case (degrees >= 112.5 && degrees < 157.5):
        return 'Юго-восточный';
      case (degrees >= 157.5 && degrees < 202.5):
        return 'Южный';
      case (degrees >= 202.5 && degrees < 247.5):
        return 'Юго-западный';
      case (degrees >= 247.5 && degrees < 292.5):
        return 'Западный';
      case (degrees >= 292.5 && degrees < 337.5):
        return 'Северо-западный';
      default:
        return 'Неопределенный';
    }
  }

  createSVGIcon(iconName, className = '', attributes = {}) {
    const svg = document.createElement('svg');
    svg.className = `cards__icon ${className}`.trim();
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('width', '32');
    svg.setAttribute('height', '32');
    svg.setAttribute('aria-hidden', 'true');

    Object.entries(attributes).forEach(([key, value]) => {
      svg.setAttribute(key, value);
    });

    const useElement = document.createElement('use');
    useElement.setAttribute('href', `images/general.svg#${iconName}`);
    svg.appendChild(useElement);

    return svg;
  }

  createWindIcon(degrees) {
    const adjustedDegrees = degrees + 45;
    const svg = this.createSVGIcon('wind', 'cards__icon--wind');
    svg.style.transform = `rotate(${adjustedDegrees}deg)`;
    svg.style.transformOrigin = '16px 16px';
    return svg;
  }

  createDetailedCard(dataItem) {
    let descriptionFragment;

    switch(dataItem.title) {
      case this.weatherTypes.pressure:
        descriptionFragment = this.getPressureText(dataItem.value);
        break;

      case this.weatherTypes.visibility:
        descriptionFragment = this.getVisibilityText(dataItem.value);
        break;

      case this.weatherTypes.wind:
        const windDegrees = this.weatherData?.currentWeather?.wind?.deg || 0;
        descriptionFragment = this.getWindDescription(windDegrees);
        break;

      case this.weatherTypes.sunrise:
      case this.weatherTypes.sunset:
        descriptionFragment = this.getTimeDescription(dataItem);
        break;

      default:
        if (Array.isArray(dataItem.description)) {
          descriptionFragment = dataItem.description
            .map(item => `<span>${item}</span>`)
            .join('');
        } else {
          descriptionFragment = dataItem.description;
        }
    }

    let meteobarFragment = ""
    if (dataItem.meteobar) {
      meteobarFragment = `
        <input
          class="cards__meteobar cards__meteobar--${dataItem.meteobar.type}"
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
    card.className = "cards__item"

    let iconElement;
    if (dataItem.title === this.weatherTypes.wind) {
      const windDegrees = this.weatherData?.currentWeather?.wind?.deg || 0;
      iconElement = this.createWindIcon(windDegrees).outerHTML;
    } else {
      iconElement = `
        <svg 
          class="cards__icon" 
          viewBox="0 0 32 32" 
          width="32" 
          height="32" 
          aria-hidden="true"
        >
          <use href="images/general.svg#${dataItem.src}"></use>
        </svg>
      `;
    }

    card.innerHTML = `
      <div class="cards__inner">
        <div class="cards__values">
          <h3 class="cards__header">${dataItem.title}</h3>
          ${iconElement}
          <output
            class="cards__value"
            role="status"
            name="meteobar-value"
          >
            ${dataItem.title === this.weatherTypes.sunrise || dataItem.title === this.weatherTypes.sunset 
              ? this.formatTime(dataItem.value) 
              : dataItem.value
            }
            ${dataItem.unit ? ' ' + dataItem.unit : ""}
          </output>
        </div>
        <div class="cards__footer">
          ${meteobarFragment}
          <span class="cards__description">${descriptionFragment}</span>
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