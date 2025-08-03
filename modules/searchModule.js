const selectors = {
  formElement: document.querySelector('[data-js-search-form]'),
  inputElement: document.querySelector('[data-js-search-input]'),
  clearButtonElement: document.querySelector('[data-js-search-clear-button]'),
  searchButtonElement: document.querySelector('[data-js-search-button]')
};

const stateClasses = {
  clearHidden: 'search__clear--hidden',
  buttonHidden: 'search__button--hidden',
};

export const initSearch = () => {
  const elementsExist = Object.values(selectors).every(element => element !== null);

  if (!elementsExist) return;

  const toggleButtonsVisibility = (hasValue) => {
    selectors.clearButtonElement.classList.toggle(stateClasses.clearHidden, !hasValue);
    selectors.searchButtonElement.classList.toggle(stateClasses.buttonHidden, hasValue);
  };

  const updateClearButton = () => {
    toggleButtonsVisibility(selectors.inputElement.value.trim() !== '');
  };

  const handleClearClick = () => {
    selectors.inputElement.value = '';
    selectors.inputElement.focus();
    toggleButtonsVisibility(false);
    console.log('');
  };

  const debounce = (func, delay) => {
    let timeoutId;
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  };

  const logInputValue = debounce(() => {
    console.log(selectors.inputElement.value);
  }, 300);

  const handleInput = () => {
    updateClearButton();
    logInputValue();
  };

  updateClearButton();

  selectors.inputElement.addEventListener('input', handleInput);
  selectors.clearButtonElement.addEventListener('click', handleClearClick);
};