const selectors = {
  // formElement: document.querySelector('[data-js-search-form]'),
  inputElement: document.querySelector('[data-js-search-input]'),
  clearButtonElement: document.querySelector('[data-js-search-clear-button]'),
  // searchButtonElement: document.querySelector('[data-js-search-button]')
};

export const initSearch = () => {
  const elementsExist = Object.values(selectors).every(element => element !== null);

  if (!elementsExist) return;

  const handleClearClick = () => {
    selectors.inputElement.value = '';
    selectors.inputElement.focus();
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
    logInputValue();
  };

  selectors.inputElement.addEventListener('input', handleInput);
  selectors.clearButtonElement.addEventListener('click', handleClearClick);
};