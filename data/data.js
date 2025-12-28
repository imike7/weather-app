const currentWeather = {
  "city": "Москва",
  "date": "2024-01-06T11:29:00",
  "unit": "°",
  "temp": -7,
  "icon": "broken-clouds",
  "text": "Облачно",
  "feelsLike": -11,
  "details": [
    {
      "type": "humidity",
      "value": 75,
      "unit": "%",
      "visualization": {
        "style": "light",
        "min": 0,
        "max": 100,
        "value": 63
      },
      "description": ["0%", "100%"]
    },
    {
      "type": "barometr",
      "value": 761,
      "visualization": {
        "style": "dark",
        "min": 730,
        "max": 780,
        "value": 761
      }
    },
    {
      "type": "visibility",
      "value": 28,
      "unit": "км",
      "visualization": {
        "style": "light",
        "min": 0,
        "max": 110,
        "value": 28
      }
    },
    {
      "type": "sunrise",
      "value": "2024-01-06T08:42:00"
    },
    {
      "type": "sunset",
      "value": "2024-01-06T16:37:00"
    },
    {
      "type": "wind",
      "value": 2,
      "unit": "м/с",
      "direction": 315
    }
  ]
};

const hourlyForecast = [
  {
    "time": "2024-01-06T12:00:00",
    "temp": -7,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T15:00:00",
    "temp": -5,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T18:00:00",
    "temp": -7,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T21:00:00",
    "temp": -9,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T00:00:00",
    "temp": -11,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T02:00:00",
    "temp": -8,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T04:00:00",
    "temp": -9,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T06:00:00",
    "temp": -10,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T08:00:00",
    "temp": -11,
    "icon": "broken-clouds"
  },
  {
    "time": "2024-01-06T10:00:00",
    "temp": -12,
    "icon": "broken-clouds"
  }
];

const dailyForecast = [
  {
    "date": "2024-01-07T00:00:00",
    "tempMin": -17,
    "tempMax": -11,
    "icon": "few-clouds"
  },
  {
    "date": "2024-01-08T00:00:00",
    "tempMin": -16,
    "tempMax": -8,
    "icon": "few-clouds"
  },
  {
    "date": "2024-01-09T00:00:00",
    "tempMin": -8,
    "tempMax": -2,
    "icon": "broken-clouds"
  },
  {
    "date": "2024-01-10T00:00:00",
    "tempMin": -12,
    "tempMax": -5,
    "icon": "broken-clouds"
  },
  {
    "date": "2024-01-11T00:00:00",
    "tempMin": -9,
    "tempMax": -3,
    "icon": "broken-clouds"
  }
];

export { currentWeather, hourlyForecast, dailyForecast };