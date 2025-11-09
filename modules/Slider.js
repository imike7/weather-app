import { capitalizeFirstLetter } from "./utils/utils.js";
import { ERROR_MESSAGES } from "./utils/constants.js";

class Slider {
  selectors = {
    root: '[data-js-slider]',
    tab: '[data-js-slider-tab]',
    slide: '[data-js-slider-slide]',
    cards: '[data-js-slider-cards]',
    arrow: '[data-js-slider-arrow]'
  };

  stateClasses = {
    tabActive: 'slider__tab--active',
    slideActive: 'slider__slide--active',
    arrowDisabled: 'slider__arrow--disabled'
  };

  constructor() {
    this.rootElement = document.querySelector(this.selectors.root);
    if (!this.rootElement) {
      throw new Error(`${ERROR_MESSAGES.missingElementError}: ${this.selectors.root}`);
    }

    this.currentTab = 'hourly';
    this.hourlyIndex = 0;
    this.dailyIndex = 0;
    this.visibleCards = 6;

    this.hourlyData = null;
    this.dailyData = null;
  }

  static async create() {
    const instance = new Slider();
    await instance.init();
    return instance;
  }

  async loadWeatherData() {
    try {
      const response = await fetch('data/data.json');
      if (!response.ok) {
        throw new Error(ERROR_MESSAGES.dataLoadError);
      }
      const data = await response.json();

      this.hourlyData = data.hourly || [];
      this.dailyData = data.daily || [];

      return data;
    } catch (error) {
      console.error(ERROR_MESSAGES.dataLoadError, error);
      return null;
    }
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

  getCurrentData() {
    return this.currentTab === 'hourly' ? this.hourlyData : this.dailyData;
  }

  getCurrentIndex() {
    return this.currentTab === 'hourly' ? this.hourlyIndex : this.dailyIndex;
  }

  setCurrentIndex(value) {
    if (this.currentTab === 'hourly') {
      this.hourlyIndex = value;
    } else {
      this.dailyIndex = value;
    }
  }

  createHourlyCard(hourData) {
    const card = document.createElement('li');
    card.className = 'slider__card';
    card.setAttribute('data-js-slider-card', '');

    // Безопасное создание элементов вместо innerHTML
    const inner = document.createElement('div');
    inner.className = 'slider__card-inner';

    const time = document.createElement('time');
    time.className = 'slider__time';
    time.setAttribute('datetime', hourData.time);
    time.textContent = this.formatTime(hourData.time);

    const svgIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgIcon.setAttribute('class',  'slider__icon');
    svgIcon.setAttribute('viewBox', '0 0 32 32');
    svgIcon.setAttribute('width', '32');
    svgIcon.setAttribute('height', '32');
    svgIcon.setAttribute('aria-hidden', 'true');

    const useElement = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    useElement.setAttribute('href', hourData.icon);
    svgIcon.appendChild(useElement);

    const temp = document.createElement('div');
    temp.className = 'slider__temp';
    temp.textContent = `${hourData.temp}°`;

    inner.append(time, svgIcon, temp);
    card.appendChild(inner);
    return card;
  }

  createDailyCard(dayData) {
    const card = document.createElement('li');
    card.className = 'slider__card';
    card.setAttribute('data-js-slider-card', '');
    const tempRange = this.formatDailyTempRange(dayData);

    const inner = document.createElement('div');
    inner.className = 'slider__card-inner';
    const time = document.createElement('time');
    time.className = 'slider__date';
    time.setAttribute('datetime', dayData.date);
    time.textContent = this.formatDate(dayData.date)

    const svgIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgIcon.setAttribute('class',  'slider__icon');
    svgIcon.setAttribute('viewBox', '0 0 32 32');
    svgIcon.setAttribute('width', '32');
    svgIcon.setAttribute('height', '32');
    svgIcon.setAttribute('aria-hidden', 'true');

    const useElement = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    useElement.setAttribute('href', dayData.icon);
    svgIcon.appendChild(useElement);

    const temp = document.createElement('div');
    temp.className = 'slider__temp';
    temp.textContent = tempRange;

    inner.append(time, svgIcon, temp);
    card.appendChild(inner);
    return card;
  }

  formatDailyTempRange(dayData) {
    if (dayData.tempMin !== undefined && dayData.tempMax !== undefined) {
      return `от ${dayData.tempMin}° до ${dayData.tempMax}°`;
    }

    return ERROR_MESSAGES.temperatureDefault;
  }

  updateCards() {
    const activeSlide = this.rootElement.querySelector(`[data-slide="${this.currentTab}"]`);
    const cardsContainer = activeSlide.querySelector(this.selectors.cards);

    if (!cardsContainer) return;

    while (cardsContainer.firstChild) {
      cardsContainer.removeChild(cardsContainer.firstChild);
    }

    const currentData = this.getCurrentData();
    const currentIndex = this.getCurrentIndex();

    if (!currentData || currentData.length === 0) {
      console.warn(`${ERROR_MESSAGES.noDataForSlide} ${this.currentTab}`);
      return;
    }

    const fragment = document.createDocumentFragment();
    const endIndex = Math.min(currentIndex + this.visibleCards, currentData.length);

    for (let i = currentIndex; i < endIndex; i++) {
      const cardData = currentData[i];
      const card = this.currentTab === 'hourly'
        ? this.createHourlyCard(cardData, i)
        : this.createDailyCard(cardData, i);
      fragment.appendChild(card);
    }

    cardsContainer.appendChild(fragment);
    this.updateArrows();
  }

  updateArrows() {
    const arrows = this.rootElement.querySelectorAll(this.selectors.arrow);
    const currentData = this.getCurrentData();
    const currentIndex = this.getCurrentIndex();

    if (!currentData || currentData.length === 0) return;

    arrows.forEach(arrow => {
      const direction = arrow.dataset.direction;
      let isDisabled = false;

      if (direction === 'prev') {
        isDisabled = currentIndex === 0;
      } else if (direction === 'next') {
        const maxIndex = Math.max(0, currentData.length - this.visibleCards);
        isDisabled = currentIndex >= maxIndex;
      }

      arrow.classList.toggle(this.stateClasses.arrowDisabled, isDisabled);
      arrow.disabled = isDisabled;
    });
  }

  switchTab(targetTab) {
    if (targetTab === this.currentTab) return;

    this.rootElement.querySelectorAll(this.selectors.tab).forEach(t => {
      t.classList.remove(this.stateClasses.tabActive);
    });

    const targetTabElement = this.rootElement.querySelector(`[data-tab="${targetTab}"]`);
    if (targetTabElement) {
      targetTabElement.classList.add(this.stateClasses.tabActive);
    }

    this.rootElement.querySelectorAll(this.selectors.slide).forEach(slide => {
      slide.classList.remove(this.stateClasses.slideActive);
    });

    const targetSlide = this.rootElement.querySelector(`[data-slide="${targetTab}"]`);
    if (targetSlide) {
      targetSlide.classList.add(this.stateClasses.slideActive);
    }

    this.currentTab = targetTab;
    this.updateCards();
  }

  handleTabClick = (event) => {
    const tab = event.target.closest(this.selectors.tab);
    if (!tab) return;

    const targetTab = tab.dataset.tab;
    this.switchTab(targetTab);
  };

  handleArrowClick = (event) => {
    const arrow = event.target.closest(this.selectors.arrow);
    if (!arrow || arrow.disabled) return;

    const direction = arrow.dataset.direction;
    const currentData = this.getCurrentData();
    const currentIndex = this.getCurrentIndex();

    if (!currentData) return;

    let newIndex = currentIndex;

    if (direction === 'prev') {
      newIndex = Math.max(0, currentIndex - 1);
    } else if (direction === 'next') {
      const maxIndex = Math.max(0, currentData.length - this.visibleCards);
      newIndex = Math.min(maxIndex, currentIndex + 1);
    }

    if (newIndex !== currentIndex) {
      this.setCurrentIndex(newIndex);
      this.updateCards();
    }
  };

  createHTML() {
    return `
      <div class="slider__tabs">
        <p class="slider__tabs-title">
          Прогноз:
        </p>
        <button class="slider__tab slider__tab--active" data-js-slider-tab data-tab="hourly" type="button">
          на 24 часа
        </button>
        <button class="slider__tab" data-js-slider-tab data-tab="daily" type="button">
          на 5 дней
        </button>
      </div>
      
      <div class="slider__slides">
        <div class="slider__slide slider__slide--active" data-js-slider-slide data-slide="hourly">
          <ul class="slider__cards" data-js-slider-cards></ul>
        </div>
        <div class="slider__slide" data-js-slider-slide data-slide="daily">
          <ul class="slider__cards" data-js-slider-cards></ul>
        </div>
      </div>
      
      <button class="slider__arrow slider__arrow--left" data-js-slider-arrow data-direction="prev" aria-label="Предыдущие карточки" type="button">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 3L7 12L16 21" stroke="#545454" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
      <button class="slider__arrow slider__arrow--right" data-js-slider-arrow data-direction="next" aria-label="Следующие карточки" type="button">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 21L17 12L8 3" stroke="#545454" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </button>
    `;
  }

  async init() {
    await this.loadWeatherData();

    if (!this.hourlyData || !this.dailyData) {
      console.error(ERROR_MESSAGES.dataLoadError);
      return;
    }

    this.rootElement.innerHTML = this.createHTML();
    this.rootElement.addEventListener('click', this.handleTabClick);
    this.rootElement.addEventListener('click', this.handleArrowClick);
    this.updateCards();
  }
}

export default Slider;