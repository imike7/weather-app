import {
  capitalizeFirstLetter,
  createForecastIcon,
  createElement,
  createSVGIcon
} from "./utils/utils.js";

import { ERROR_MESSAGES } from "./constants.js";

import { hourlyForecast, dailyForecast} from "../data/data.js";

const rootSelector = '[data-js-forecast]';

class Forecast {
  static DEFAULT_TAB = 'hourly'

  static formatTime(isoString) {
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

  static formatDate(isoString) {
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

  static formatDailyTempRange(dayData) {
    const { tempMin, tempMax } = dayData
    if (tempMin !== undefined && tempMax !== undefined) {
      return `от ${tempMin}° до ${tempMax}°`;
    }

    return ERROR_MESSAGES.temperatureDefault;
  }

  selectors = {
    root: rootSelector,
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

    this.currentTab = Forecast.DEFAULT_TAB;
    this.hourlyIndex = 0;
    this.dailyIndex = 0;
    this.hourlyData = null;
    this.dailyData = null;

    this.hourlyData = hourlyForecast || [];
    this.dailyData = dailyForecast || [];
  }

  static async create() {
    const instance = new Forecast();
    await instance.init();
    return instance;
  }

  /*async fetchWeatherData() {
    const response = await fetch(WEATHER_DATA_PATH);
    if (!response.ok) {
      throw new Error(ERROR_MESSAGES.dataLoadError);
    }
    const { hourly, daily } = await response.json();

    this.hourlyData = hourlyForecast || [];
    this.dailyData = dailyForecast || [];

    return { hourly, daily }
  }*/

  createForecast() {
    const forecast = createElement('div', 'forecast__tabs');
    const paragraph = createElement('p', 'forecast__tabs-title', "Прогноз:");

    const tabButton24h = createElement(
      'button',
      `forecast__tab forecast__tab--active`,
      'на 24 часа',
      {
        'data-js-forecast-tab-button': '',
        'data-tab': 'hourly',
        'type': 'button',
      }
    );

    const tabButton5d = createElement(
      'button',
      'forecast__tab',
      'на 5 дней',
      {
        'data-js-forecast-tab-button': '',
        'data-tab': 'daily',
        'type': 'button',
      }
    );

    const tabsFragment = document.createDocumentFragment()
    tabsFragment.append(paragraph, tabButton24h, tabButton5d)
    forecast.appendChild(tabsFragment);

    const forecastCarousels = createElement('div', 'forecast__carousels');

    const carouselHourly = createElement(
      'div',
      `forecast__carousel forecast__carousel--active`,
      null,
      {
        'data-js-forecast-carousel': '',
        'data-carousel': 'hourly',
        'aria-live': 'polite'
      }
    );

    const carouselCardsHourly = createElement('ul', 'forecast__cards', null, {
      'data-js-forecast-cards': ''
    });

    carouselHourly.appendChild(carouselCardsHourly);

    const carouselDaily = createElement('div', 'forecast__carousel', null, {
      'data-js-forecast-carousel': '',
      'data-carousel': 'daily',
      'aria-live': 'polite'
    });

    const carouselCardsDaily = createElement('ul', 'forecast__cards', null, {
      'data-js-forecast-cards': ''
    });

    carouselDaily.appendChild(carouselCardsDaily);

    const ArrowButtonPrev = createElement('button', 'forecast__arrow forecast__arrow--left', null, {
      'data-js-forecast-arrow': '',
      'data-direction': 'prev',
      'aria-label': 'Предыдущие карточки',
      'title': 'Предыдущие карточки',
      'type': 'button'
    });

    const arrowLeftImage = createSVGIcon('arrow-left', 24, 'forecast__arrow-image');
    ArrowButtonPrev.appendChild(arrowLeftImage);

    const ArrowButtonNext = createElement('button', 'forecast__arrow forecast__arrow--right', null, {
      'data-js-forecast-arrow': '',
      'data-direction': 'next',
      'aria-label': 'Следующие карточки',
      'title': 'Следующие карточки',
      'type': 'button'
    });

    const arrowRightImage = createSVGIcon('arrow-right', 24, 'forecast__arrow-image');
    ArrowButtonNext.appendChild(arrowRightImage);

    forecastCarousels.append(ArrowButtonPrev, carouselHourly, carouselDaily, ArrowButtonNext);

    return this.rootElement.append(forecast, forecastCarousels);
  }

  createHourlyCard(hourData) {
    const { time, icon, temp } = hourData

    const card = createElement('li', 'forecast__card', null, {
      'data-js-forecast-card': ''
    });

    const inner = createElement('div', 'forecast__card-inner');

    const timeElement = createElement('time', 'forecast__time', Forecast.formatTime(time), {
      'datetime': time
    });

    const svgIcon = createForecastIcon(icon, 32, 'forecast__icon');

    const tempElement = createElement('div', 'forecast__temp', `${temp}°`);

    inner.append(timeElement, svgIcon, tempElement);
    card.appendChild(inner);
    return card;
  }

  createDailyCard(dayData) {
    const { date, icon } = dayData

    const tempRange = Forecast.formatDailyTempRange(dayData);

    const card = createElement('li', 'forecast__card', null, {
      'data-js-forecast-card': ''
    });

    const inner = createElement('div', 'forecast__card-inner');

    const time = createElement('time', 'forecast__date', Forecast.formatDate(date), {
      'datetime': date
    });

    const svgIcon = createForecastIcon(icon, 32, 'forecast__icon');

    const temp = createElement('div', 'forecast__temp', tempRange);

    inner.append(time, svgIcon, temp);
    card.appendChild(inner);
    return card;
  }

  switchTab(targetTab) {
    const { tabActive, carouselActive } = this.stateClasses;

    if (targetTab === this.currentTab) return;

    this.tabButtonElements.forEach(t => {
      t.classList.remove(tabActive);
    });

    const targetTabElement = this.rootElement.querySelector(`[data-tab="${targetTab}"]`);
    if (targetTabElement) {
      targetTabElement.classList.add(tabActive);
    }

    this.carouselElements.forEach(carousel => {
      carousel.classList.remove(carouselActive);
    });

    const targetCarousel = this.rootElement.querySelector(`[data-carousel="${targetTab}"]`);
    if (targetCarousel) {
      targetCarousel.classList.add(carouselActive);
    }

    this.currentTab = targetTab;
    this.updateCards();
  }

  updateCards() {
    const activeCarousel = this.rootElement.querySelector(`[data-carousel="${this.currentTab}"]`);
    const cardsContainer = activeCarousel.querySelector(this.selectors.cards);

    if (!cardsContainer) return;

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
      const card = this.currentTab === Forecast.DEFAULT_TAB
        ? this.createHourlyCard(cardData, i)
        : this.createDailyCard(cardData, i);
      fragment.appendChild(card);
    });

    cardsContainer.appendChild(fragment);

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
        const maxScrollLeft = cardsContainer.scrollWidth - cardsContainer.clientWidth;
        isDisabled = cardsContainer.scrollLeft >= maxScrollLeft - 1;
      }

      arrow.classList.toggle(this.stateClasses.arrowDisabled, isDisabled);
      arrow.disabled = isDisabled;
    });
  }

  getCurrentData() {
    return this.currentTab === Forecast.DEFAULT_TAB ? this.hourlyData : this.dailyData;
  }

  getCurrentIndex() {
    return this.currentTab === Forecast.DEFAULT_TAB ? this.hourlyIndex : this.dailyIndex;
  }

  onTabClick = ({ target }) => {
    const tab = target.closest(this.selectors.tabButton);
    if (!tab) return;

    const targetTab = tab.getAttribute('data-tab');
    this.switchTab(targetTab);
  };

  onArrowClick = ({ target }) => {
    const arrow = target.closest(this.selectors.arrow);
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

  onCardsScroll = ({ target }) => {
    const cardsContainer = target.closest(this.selectors.cards);
    if (!cardsContainer) return;

    this.updateArrows();
  };

  async init() {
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

export default Forecast;