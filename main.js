/*import { initSearch } from './modules/Search.js';
import { initWeatherCards } from './modules/WeatherCard.js';

document.addEventListener('DOMContentLoaded', async () => {
  initSearch();
  await initWeatherCards();
});*/

import Search from "./modules/Search.js";
import WeatherCard from "./modules/WeatherCard.js";
// import WeatherCard from "./modules/WeatherCard.js";

new Search()
new WeatherCard()