class Search {
  selectors = {
    input: '[data-js-search-input]',
  }

  constructor() {
    this.inputElement = document.querySelector(this.selectors.input)
    this.bindEvents()
  }

  logInputValue = () => {
      console.log(this.inputElement.value)
  }

  debounce = (func, delay) => {
    let timeoutId;
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  };

  debouncedLog = this.debounce(this.logInputValue, 300)

  handleInput = () => {
    this.debouncedLog()
  }

  handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
    }
  }

  bindEvents() {
    this.inputElement.addEventListener('input', this.handleInput)
    this.inputElement.addEventListener('keydown', this.handleKeyDown)
  }
}

export default Search