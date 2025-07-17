const searchFormElement = document.querySelector('[data-js-search-form]');
const searchClearButtonElement = document.querySelector('[data-js-search-clear-button]');
const searchButtonElement = document.querySelector('[data-js-search-button]');
const searchInputElement = document.querySelector('[data-js-search-input]');

if (searchFormElement && searchInputElement && searchClearButtonElement && searchButtonElement) {
  const toggleButtonsVisibility = (hasValue) => {
    if (hasValue) {
      searchClearButtonElement.classList.remove('search__clear--hidden');
      searchButtonElement.classList.add('search__button--hidden');
    } else {
      searchClearButtonElement.classList.add('search__clear--hidden');
      searchButtonElement.classList.remove('search__button--hidden');
    }
  };

  const updateClearButton = () => {
    toggleButtonsVisibility(searchInputElement.value.trim() !== '');
  };

  const handleClearClick = () => {
    searchInputElement.value = '';
    searchInputElement.focus();
    toggleButtonsVisibility(false);
  };

  const handleFormSubmit = (event) => {
    event.preventDefault();
    console.log(searchInputElement.value);
  };

  updateClearButton();

  searchInputElement.addEventListener('input', updateClearButton);
  searchClearButtonElement.addEventListener('click', handleClearClick);
  searchFormElement.addEventListener('submit', handleFormSubmit);
}