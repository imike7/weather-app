class Search {
  static Keys = {
    ENTER: 'Enter',
  }

  static Timing = {
    DEBOUNCE_DELAY: 300,
  }

  selectors = {
    input: '[data-js-search-input]',
  }

  constructor() {
    this.inputElement = document.querySelector(this.selectors.input)
    if (!this.inputElement) {
      console.error('No input element found');
      return
    }
    this.bindEvents()
  }

  logInputValue = () => {
      console.log(this.inputElement.value)
  }

  debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this,args);
      }, delay);
    };
  };

  debouncedLog = this.debounce(this.logInputValue, Search.Timing.DEBOUNCE_DELAY)

  handleInput = () => {
    this.debouncedLog()
  }

  handleKeyDown = (event) => {
    if (event.key === Search.Keys.ENTER) {
      event.preventDefault()
    }
  }

  bindEvents() {
    this.inputElement.addEventListener('input', this.handleInput)
    this.inputElement.addEventListener('keydown', this.handleKeyDown)
  }
}

export default Search