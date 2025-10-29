import Search from "./modules/Search.js";
import WeatherRender from "./modules/WeatherRender.js";

new Search();

WeatherRender.create().catch(error => {
  console.error('Ошибка инициализации WeatherRender:', error)
});
