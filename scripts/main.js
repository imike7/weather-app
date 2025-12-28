import Search from "./Search.js";
import Current from "./Current.js";
import Forecast from "./Forecast.js";

new Search();

Current.create().catch(error => {
  console.error('Ошибка инициализации Current:', error)
});

Forecast.create().catch(error => {
  console.error('Ошибка инициализации Forecast:', error)
});
