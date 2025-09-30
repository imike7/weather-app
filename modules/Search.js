import debounce from "../utils/debounce.js";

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

  handleInput = () => {
    this.debouncedLog()
  }

  handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault()
    }
  }

  debouncedLog = debounce(this.logInputValue, 300)

  bindEvents() {
    this.inputElement.addEventListener('input', this.handleInput)
    this.inputElement.addEventListener('keydown', this.handleKeyDown)
  }
}

export default Search