import Search from "./modules/Search.js";
import WeatherRender from "./modules/WeatherRender.js";

new Search();

WeatherRender.create()
  .then(() => console.log('WeatherRender готов'))
  .catch(error => console.error('Ошибка инициализации:', error));
