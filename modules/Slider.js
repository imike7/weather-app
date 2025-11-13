import { capitalizeFirstLetter, createSVGIcon } from "./utils/utils.js";
import { WEATHER_DATA_PATH, ERROR_MESSAGES } from "./utils/constants.js";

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
      const response = await fetch(WEATHER_DATA_PATH);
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

    const inner = document.createElement('div');
    inner.className = 'slider__card-inner';

    const time = document.createElement('time');
    time.className = 'slider__time';
    time.setAttribute('datetime', hourData.time);
    time.textContent = this.formatTime(hourData.time);

    const svgIcon = createSVGIcon(hourData.icon, 32, 'slider__icon')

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

    const svgIcon = createSVGIcon(dayData.icon, 32, 'slider__icon')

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

  createSlider() {
    const slider = document.createElement('div');
    slider.classList.add('slider__tabs');

    const paragraph = document.createElement('p');
    paragraph.classList.add('slider__tabs-title');
    paragraph.textContent = "Прогноз:"

    const sliderTabButton24h = document.createElement('button');
    sliderTabButton24h.classList.add('slider__tab');
    sliderTabButton24h.classList.add('slider__tab--active');
    sliderTabButton24h.setAttribute('data-js-slider-tab', '');
    sliderTabButton24h.setAttribute('data-tab', 'hourly');
    sliderTabButton24h.setAttribute('type', 'button');
    sliderTabButton24h.textContent = 'на 24 часа'

    const sliderTabButton5d = document.createElement('button');
    sliderTabButton5d.classList.add('slider__tab');
    sliderTabButton5d.setAttribute('data-js-slider-tab', '');
    sliderTabButton5d.setAttribute('data-tab', 'daily');
    sliderTabButton5d.setAttribute('type', 'button');
    sliderTabButton5d.textContent = 'на 5 дней'

    slider.append(paragraph, sliderTabButton24h, sliderTabButton5d)

    const sliderSlides = document.createElement('div')
    sliderSlides.classList.add('slider__slides');

    const sliderSlideHourly = document.createElement('div');
    sliderSlideHourly.classList.add('slider__slide');
    sliderSlideHourly.classList.add('slider__slide--active');
    sliderSlideHourly.setAttribute('data-js-slider-slide', '');
    sliderSlideHourly.setAttribute('data-slide', 'hourly');

    const sliderCardsHourly = document.createElement('ul');
    sliderCardsHourly.classList.add('slider__cards');
    sliderCardsHourly.setAttribute('data-js-slider-cards', '');

    sliderSlideHourly.appendChild(sliderCardsHourly);

    const sliderSlideDaily = document.createElement('div');
    sliderSlideDaily.classList.add('slider__slide');
    sliderSlideDaily.setAttribute('data-js-slider-slide', '');
    sliderSlideDaily.setAttribute('data-slide', 'daily');

    const sliderCardsDaily = document.createElement('ul');
    sliderCardsDaily.classList.add('slider__cards');
    sliderCardsDaily.setAttribute('data-js-slider-cards', '');

    sliderSlideDaily.appendChild(sliderCardsDaily);

    sliderSlides.append(sliderSlideHourly, sliderSlideDaily);

    const sliderArrowButtonPrev = document.createElement('button');
    sliderArrowButtonPrev.classList.add('slider__arrow');
    sliderArrowButtonPrev.classList.add('slider__arrow--left');
    sliderArrowButtonPrev.setAttribute('data-js-slider-arrow', '');
    sliderArrowButtonPrev.setAttribute('data-direction', 'prev');
    sliderArrowButtonPrev.setAttribute('aria-label', 'Предыдущие карточки');
    sliderArrowButtonPrev.setAttribute('title', 'Предыдущие карточки');
    sliderArrowButtonPrev.setAttribute('type', 'button');

    const sliderArrowLeft = createSVGIcon('arrow-left', 24);
    sliderArrowButtonPrev.appendChild(sliderArrowLeft);

    const sliderArrowButtonNext = document.createElement('button');
    sliderArrowButtonNext.classList.add('slider__arrow');
    sliderArrowButtonNext.classList.add('slider__arrow--right');
    sliderArrowButtonNext.setAttribute('data-js-slider-arrow', '');
    sliderArrowButtonNext.setAttribute('data-direction', 'next');
    sliderArrowButtonNext.setAttribute('aria-label', 'Следующие карточки');
    sliderArrowButtonNext.setAttribute('title', 'Следующие карточки');
    sliderArrowButtonNext.setAttribute('type', 'button');

    const sliderArrowRight = createSVGIcon('arrow-right', 24);
    sliderArrowButtonNext.appendChild(sliderArrowRight);

    return this.rootElement.append(slider, sliderSlides, sliderArrowButtonPrev, sliderArrowButtonNext);
  }

  async init() {
    await this.loadWeatherData();

    if (!this.hourlyData || !this.dailyData) {
      console.error(ERROR_MESSAGES.dataLoadError);
      return;
    }

    this.createSlider()
    this.rootElement.addEventListener('click', this.handleTabClick);
    this.rootElement.addEventListener('click', this.handleArrowClick);
    this.updateCards();
  }
}

export default Slider;