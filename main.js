import Search from "./modules/Search.js";
import Current from "./modules/Current.js";
import Forecast from "./modules/Forecast.js";

new Search();

Current.create().catch(error => {
  console.error('Ошибка инициализации Current:', error)
});

Forecast.create().catch(error => {
  console.error('Ошибка инициализации Forecast:', error)
});
