export function capitalizeFirstLetter (string) {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1);
}

export function createSVGIcon(iconName, iconSize = 32, className = '', attributes = {}) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', `${className}`.trim());
  svg.setAttribute('viewBox', `0 0 ${iconSize} ${iconSize}`);
  svg.setAttribute('width', `${iconSize}`);
  svg.setAttribute('height', `${iconSize}`);
  svg.setAttribute('aria-hidden', 'true');

  Object.entries(attributes).forEach(([key, value]) => {
    svg.setAttribute(key, value);
  });

  const useElement = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  svg.appendChild(useElement);
  // Fallback для Firefox и старых браузеров
  useElement.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `./public/sprite.svg#${iconName}`);

  return svg;
}

export function createElement(tag, className, content = null, attributes = {}) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content) element.textContent = content;

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value)
  })

  return element;
}

export function createDetailedCardsIcon(iconName, iconSize = 32, className = '', attributes = {}) {
  const img = document.createElement('img');
  img.setAttribute('class', `${className}`.trim());
  img.setAttribute('width', `${iconSize}`);
  img.setAttribute('height', `${iconSize}`);
  img.setAttribute('alt', '');
  img.setAttribute('src', iconName.includes('/') ? iconName : `./public/images/icons/detailed-cards-icons/${iconName}.png`);

  Object.entries(attributes).forEach(([key, value]) => {
    img.setAttribute(key, value);
  });

  return img;
}

export function createForecastIcon(iconName, iconSize = 32, className = '', attributes = {}) {
  const img = document.createElement('img');
  img.setAttribute('class', `${className}`.trim());
  img.setAttribute('width', `${iconSize}`);
  img.setAttribute('height', `${iconSize}`);
  img.setAttribute('alt', '');
  img.setAttribute('src', iconName.includes('/') ? iconName : `./public/images/icons/forecast-day-icons/${iconName}.png`);

  Object.entries(attributes).forEach(([key, value]) => {
    img.setAttribute(key, value);
  });

  return img;
}