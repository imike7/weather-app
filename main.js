import Search from "./modules/Search.js";
import WeatherRender from "./modules/WeatherRender.js";
import Slider from "./modules/Slider.js";

new Search();

WeatherRender.create().catch(error => {
  console.error('Ошибка инициализации WeatherRender:', error)
});

Slider.create().catch(error => {
  console.error('Ошибка инициализации Slider:', error)
});
