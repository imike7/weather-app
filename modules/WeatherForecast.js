import { capitalizeFirstLetter, createSVGIcon } from "./utils/utils.js";
import { WEATHER_DATA_PATH, ERROR_MESSAGES } from "./utils/constants.js";

class WeatherForecast {
  selectors = {
    root: '[data-js-forecast]',
    tabButton: '[data-js-forecast-tab-button]',
    carousel: '[data-js-forecast-carousel]',
    cards: '[data-js-forecast-cards]',
    arrow: '[data-js-forecast-arrow]'
  };

  stateClasses = {
    tabActive: 'forecast__tab--active',
    carouselActive: 'forecast__carousel--active',
    arrowDisabled: 'forecast__arrow--disabled'
  };

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root);

    if (!this.rootElement) {
      throw new Error(`${ERROR_MESSAGES.missingElementError}: ${this.selectors.root}`);
    }

    this.currentTab = 'hourly';
    this.hourlyIndex = 0;
    this.dailyIndex = 0;

    this.hourlyData = null;
    this.dailyData = null;
  }

  static async create() {
    const instance = new WeatherForecast();
    await instance.init();
    return instance;
  }

  async loadWeatherData() {
    const response = await fetch(WEATHER_DATA_PATH);
    if (!response.ok) {
      throw new Error(ERROR_MESSAGES.dataLoadError);
    }
    const data = await response.json();

    this.hourlyData = data.hourly || [];
    this.dailyData = data.daily || [];

    return data
  }

  createForecast() {
    const forecast = document.createElement('div');
    forecast.classList.add('forecast__tabs');

    const paragraph = document.createElement('p');
    paragraph.classList.add('forecast__tabs-title');
    paragraph.textContent = "Прогноз:"

    const TabButton24h = document.createElement('button');
    TabButton24h.classList.add('forecast__tab');
    TabButton24h.classList.add('forecast__tab--active');
    TabButton24h.setAttribute('data-js-forecast-tab-button', '');
    TabButton24h.setAttribute('data-tab', 'hourly');
    TabButton24h.setAttribute('type', 'button');
    TabButton24h.textContent = 'на 24 часа'

    const TabButton5d = document.createElement('button');
    TabButton5d.classList.add('forecast__tab');
    TabButton5d.setAttribute('data-js-forecast-tab-button', '');
    TabButton5d.setAttribute('data-tab', 'daily');
    TabButton5d.setAttribute('type', 'button');
    TabButton5d.textContent = 'на 5 дней'

    forecast.append(paragraph, TabButton24h, TabButton5d)

    const forecastCarousels = document.createElement('div')
    forecastCarousels.classList.add('forecast__carousels');

    const carouselHourly = document.createElement('div');
    carouselHourly.classList.add('forecast__carousel');
    carouselHourly.classList.add('forecast__carousel--active');
    carouselHourly.setAttribute('data-js-forecast-carousel', '');
    carouselHourly.setAttribute('data-carousel', 'hourly');
    carouselHourly.setAttribute('aria-live', 'polite');

    const carouselCardsHourly = document.createElement('ul');
    carouselCardsHourly.classList.add('forecast__cards');
    carouselCardsHourly.setAttribute('data-js-forecast-cards', '');

    carouselHourly.appendChild(carouselCardsHourly);

    const carouselDaily = document.createElement('div');
    carouselDaily.classList.add('forecast__carousel');
    carouselDaily.setAttribute('data-js-forecast-carousel', '');
    carouselDaily.setAttribute('data-carousel', 'daily');
    carouselDaily.setAttribute('aria-live', 'polite');

    const carouselCardsDaily = document.createElement('ul');
    carouselCardsDaily.classList.add('forecast__cards');
    carouselCardsDaily.setAttribute('data-js-forecast-cards', '');

    carouselDaily.appendChild(carouselCardsDaily);

    forecastCarousels.append(carouselHourly, carouselDaily);

    const ArrowButtonPrev = document.createElement('button');
    ArrowButtonPrev.classList.add('forecast__arrow');
    ArrowButtonPrev.classList.add('forecast__arrow--left');
    ArrowButtonPrev.setAttribute('data-js-forecast-arrow', '');
    ArrowButtonPrev.setAttribute('data-direction', 'prev');
    ArrowButtonPrev.setAttribute('aria-label', 'Предыдущие карточки');
    ArrowButtonPrev.setAttribute('title', 'Предыдущие карточки');
    ArrowButtonPrev.setAttribute('type', 'button');

    const arrowLeftImage = createSVGIcon('arrow-left', 24);
    ArrowButtonPrev.appendChild(arrowLeftImage);

    const ArrowButtonNext = document.createElement('button');
    ArrowButtonNext.classList.add('forecast__arrow');
    ArrowButtonNext.classList.add('forecast__arrow--right');
    ArrowButtonNext.setAttribute('data-js-forecast-arrow', '');
    ArrowButtonNext.setAttribute('data-direction', 'next');
    ArrowButtonNext.setAttribute('aria-label', 'Следующие карточки');
    ArrowButtonNext.setAttribute('title', 'Следующие карточки');
    ArrowButtonNext.setAttribute('type', 'button');

    const arrowRightImage = createSVGIcon('arrow-right', 24);
    ArrowButtonNext.appendChild(arrowRightImage);

    return this.rootElement.append(forecast, forecastCarousels, ArrowButtonPrev, ArrowButtonNext);
  }

  createHourlyCard(hourData) {
    const card = document.createElement('li');
    card.className = 'forecast__card';
    card.setAttribute('data-js-forecast-card', '');

    const inner = document.createElement('div');
    inner.className = 'forecast__card-inner';

    const time = document.createElement('time');
    time.className = 'forecast__time';
    time.setAttribute('datetime', hourData.time);
    time.textContent = this.formatTime(hourData.time);

    const svgIcon = createSVGIcon(hourData.icon, 32, 'forecast__icon')

    const temp = document.createElement('div');
    temp.className = 'forecast__temp';
    temp.textContent = `${hourData.temp}°`;

    inner.append(time, svgIcon, temp);
    card.appendChild(inner);
    return card;
  }

  createDailyCard(dayData) {
    const card = document.createElement('li');
    card.className = 'forecast__card';
    card.setAttribute('data-js-forecast-card', '');
    const tempRange = this.formatDailyTempRange(dayData);

    const inner = document.createElement('div');
    inner.className = 'forecast__card-inner';
    const time = document.createElement('time');
    time.className = 'forecast__date';
    time.setAttribute('datetime', dayData.date);
    time.textContent = this.formatDate(dayData.date)

    const svgIcon = createSVGIcon(dayData.icon, 32, 'forecast__icon')

    const temp = document.createElement('div');
    temp.className = 'forecast__temp';
    temp.textContent = tempRange;

    inner.append(time, svgIcon, temp);
    card.appendChild(inner);
    return card;
  }

  switchTab(targetTab) {
    if (targetTab === this.currentTab) return;

    this.tabButtonElements.forEach(t => {
      t.classList.remove(this.stateClasses.tabActive);
    });

    const targetTabElement = this.rootElement.querySelector(`[data-tab="${targetTab}"]`);
    if (targetTabElement) {
      targetTabElement.classList.add(this.stateClasses.tabActive);
    }

    this.carouselElements.forEach(carousel => {
      carousel.classList.remove(this.stateClasses.carouselActive);
    });

    const targetCarousel = this.rootElement.querySelector(`[data-carousel="${targetTab}"]`);
    if (targetCarousel) {
      targetCarousel.classList.add(this.stateClasses.carouselActive);
    }

    this.currentTab = targetTab;
    this.updateCards();
  }

  updateCards() {
    const activeCarousel = this.rootElement.querySelector(`[data-carousel="${this.currentTab}"]`);
    const cardsContainer = activeCarousel.querySelector(this.selectors.cards);

    if (!cardsContainer) return;

    // Всегда пересоздаем карточки при смене таба или обновлении данных
    while (cardsContainer.firstChild) {
      cardsContainer.removeChild(cardsContainer.firstChild);
    }

    const currentData = this.getCurrentData();
    if (!currentData || currentData.length === 0) {
      console.warn(`${ERROR_MESSAGES.noDataForCarousel} ${this.currentTab}`);
      return;
    }

    const fragment = document.createDocumentFragment();
    currentData.forEach((cardData, i) => {
      const card = this.currentTab === 'hourly'
        ? this.createHourlyCard(cardData, i)
        : this.createDailyCard(cardData, i);
      fragment.appendChild(card);
    });

    cardsContainer.appendChild(fragment);

    // Обновляем позицию после создания карточек
    this.updateCarouselPosition();
    this.updateArrows();
  }

  updateCarouselPosition() {
    const activeCarousel = this.rootElement.querySelector(`[data-carousel="${this.currentTab}"]`);
    const cardsContainer = activeCarousel.querySelector(this.selectors.cards);
    const currentIndex = this.getCurrentIndex();

    if (!cardsContainer || cardsContainer.children.length === 0) return;

    const card = cardsContainer.children[0];
    const cardWidth = card.offsetWidth;
    const computedStyle = getComputedStyle(cardsContainer);
    const gap = parseFloat(computedStyle.gap) || 0;

    const scrollAmount = currentIndex * (cardWidth + gap);

    cardsContainer.scrollTo({
      left: scrollAmount,
      behavior: 'smooth'
    });
  }

  updateArrows() {
    const arrows = this.rootElement.querySelectorAll(this.selectors.arrow);
    const activeCarousel = this.rootElement.querySelector(`[data-carousel="${this.currentTab}"]`);
    const cardsContainer = activeCarousel.querySelector(this.selectors.cards);

    if (!cardsContainer || cardsContainer.children.length === 0) return;

    arrows.forEach(arrow => {
      const direction = arrow.dataset.direction;
      let isDisabled = false;

      if (direction === 'prev') {
        isDisabled = cardsContainer.scrollLeft <= 0;
      } else if (direction === 'next') {
        // Проверяем, достигли ли мы конца скролла
        const maxScrollLeft = cardsContainer.scrollWidth - cardsContainer.clientWidth;
        isDisabled = cardsContainer.scrollLeft >= maxScrollLeft - 1; // -1 для учета погрешности
      }

      arrow.classList.toggle(this.stateClasses.arrowDisabled, isDisabled);
      arrow.disabled = isDisabled;
    });
  }

  getCurrentData() {
    return this.currentTab === 'hourly' ? this.hourlyData : this.dailyData;
  }

  getCurrentIndex() {
    return this.currentTab === 'hourly' ? this.hourlyIndex : this.dailyIndex;
  }

  formatTime(isoString) {
    if (!isoString) return ERROR_MESSAGES.timeDefault;

    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(date);
    } catch (error) {
      console.error(ERROR_MESSAGES.timeFormatError, error);
      return ERROR_MESSAGES.timeDefault;
    }
  }

  formatDate(isoString) {
    try {
      const date = new Date(isoString);
      const formatedDate =  new Intl.DateTimeFormat('ru-RU', {
        weekday: 'short',
        day: '2-digit',
        month: 'short'
      }).format(date);
      return capitalizeFirstLetter(formatedDate);
    } catch (error) {
      console.error(ERROR_MESSAGES.dateFormatError, error);
      return ERROR_MESSAGES.temperatureDefault;
    }
  }

  formatDailyTempRange(dayData) {
    if (dayData.tempMin !== undefined && dayData.tempMax !== undefined) {
      return `от ${dayData.tempMin}° до ${dayData.tempMax}°`;
    }

    return ERROR_MESSAGES.temperatureDefault;
  }

  onTabClick = (event) => {
    const tab = event.target.closest(this.selectors.tabButton);
    if (!tab) return;

    const targetTab = tab.getAttribute('data-tab');
    this.switchTab(targetTab);
  };

  onArrowClick = (event) => {
    const arrow = event.target.closest(this.selectors.arrow);
    if (!arrow || arrow.disabled) return;

    const direction = arrow.getAttribute('data-direction');
    const activeCarousel = this.rootElement.querySelector(`[data-carousel="${this.currentTab}"]`);
    const cardsContainer = activeCarousel.querySelector(this.selectors.cards);

    if (!cardsContainer) return;

    const card = cardsContainer.children[0];
    const cardWidth = card.offsetWidth;
    const computedStyle = getComputedStyle(cardsContainer);
    const gap = parseFloat(computedStyle.gap) || 0;

    const scrollAmount = cardWidth + gap;

    if (direction === 'prev') {
      cardsContainer.scrollBy({
        left: -scrollAmount,
        behavior: 'smooth'
      });
    } else if (direction === 'next') {
      cardsContainer.scrollBy({
        left: scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  onCardsScroll = (event) => {
    const cardsContainer = event.target.closest(this.selectors.cards);
    if (!cardsContainer) return;

    this.updateArrows();
  };

  async init() {
    await this.loadWeatherData();

    if (!this.hourlyData || !this.dailyData) {
      console.error(ERROR_MESSAGES.dataLoadError);
      return;
    }

    this.createForecast()
    this.tabButtonElements = this.rootElement.querySelectorAll(this.selectors.tabButton);
    this.carouselElements = this.rootElement.querySelectorAll(this.selectors.carousel);
    this.cardsContainers = this.rootElement.querySelectorAll(this.selectors.cards);
    this.cardsContainers.forEach(container => {
      container.addEventListener('scroll', this.onCardsScroll);
    });

    this.rootElement.addEventListener('click', this.onTabClick);
    this.rootElement.addEventListener('click', this.onArrowClick);
    this.updateCards();

    window.addEventListener('resize', () => {
      this.updateArrows();
    });
  }
}

export default WeatherForecast;