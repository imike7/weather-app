import { initSearch } from './modules/searchModule.js';
import { initWeatherCards } from './modules/weatherCardModule.js';

document.addEventListener('DOMContentLoaded', async () => {
  initSearch();
  await initWeatherCards();
});
