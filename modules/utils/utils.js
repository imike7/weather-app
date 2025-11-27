export function capitalizeFirstLetter (string) {
  if (!string) return '';
  return string.charAt(0).toUpperCase() + string.slice(1);
}

export function createSVGIcon(iconName, iconSize = 32, className = '', attributes = {}) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', `cards__icon ${className}`.trim());
  svg.setAttribute('viewBox', `0 0 ${iconSize} ${iconSize}`);
  svg.setAttribute('width', `${iconSize}`);
  svg.setAttribute('height', `${iconSize}`);
  svg.setAttribute('aria-hidden', 'true');

  Object.entries(attributes).forEach(([key, value]) => {
    svg.setAttribute(key, value);
  });

  const useElement = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  useElement.setAttribute('href', `images/general.svg#${iconName}`);
  svg.appendChild(useElement);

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