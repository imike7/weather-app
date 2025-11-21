import Search from "./modules/Search.js";
import WeatherCurrent from "./modules/WeatherCurrent.js";
import WeatherForecast from "./modules/WeatherForecast.js";

new Search();

WeatherCurrent.create().catch(error => {
  console.error('Ошибка инициализации WeatherCurrent:', error)
});

WeatherForecast.create().catch(error => {
  console.error('Ошибка инициализации WeatherForecast:', error)
});
