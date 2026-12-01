import debounce from 'lodash.debounce';
import PNotify from 'pnotify/dist/es/PNotify';
import 'pnotify/dist/PNotify.css';
import 'pnotify/dist/BrightTheme.css';
import fetchCountries from './fetchCountries';

const input = document.querySelector('#country-input');
const clearButton = document.querySelector('#clear-button');
const results = document.querySelector('#results');
const status = document.querySelector('#status');
let requestId = 0;

function clearResults() {
  results.replaceChildren();
  status.textContent = '';
}

function notifyTooMany() {
  PNotify.alert({
    title: 'Забагато збігів',
    text: 'Будь ласка, введи точнішу назву країни.',
    type: 'notice',
    delay: 2500,
  });
}

function renderCountryList(countries) {
  const list = document.createElement('ul');
  list.className = 'country-list';
  countries.forEach(country => {
    const item = document.createElement('li');
    item.textContent = country.name?.common ?? 'Невідома країна';
    list.append(item);
  });
  results.replaceChildren(list);
}

function renderCountry(country) {
  const card = document.createElement('article');
  card.className = 'country-card';

  const heading = document.createElement('h2');
  heading.textContent = country.name?.common ?? 'Невідома країна';
  card.append(heading);

  const details = document.createElement('div');
  details.className = 'country-details';
  const languages = Object.values(country.languages ?? {}).join(', ') || 'Немає даних';
  const capital = country.capital?.[0] ?? 'Немає даних';
  const population = Number.isFinite(country.population)
    ? new Intl.NumberFormat('uk-UA').format(country.population)
    : 'Немає даних';

  [
    ['Столиця', capital],
    ['Населення', population],
    ['Мови', languages],
  ].forEach(([label, value]) => {
    const row = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = `${label}: `;
    row.append(strong, document.createTextNode(value));
    details.append(row);
  });

  const flag = document.createElement('img');
  flag.className = 'country-flag';
  flag.src = country.flags?.svg ?? country.flags?.png ?? '';
  flag.alt = country.flags?.alt || `Прапор країни ${country.name?.common ?? ''}`;
  flag.loading = 'lazy';
  card.append(details, flag);
  results.replaceChildren(card);
}

function handleCountries(countries, query, id) {
  if (id !== requestId || input.value.trim() !== query) return;
  if (!countries.length) {
    status.textContent = 'Країну не знайдено. Спробуй іншу назву.';
  } else if (countries.length > 10) {
    notifyTooMany();
  } else if (countries.length > 1) {
    renderCountryList(countries);
  } else {
    renderCountry(countries[0]);
  }
}

const searchCountries = debounce(query => {
  const id = ++requestId;
  status.textContent = 'Шукаємо…';
  fetchCountries(query)
    .then(countries => handleCountries(countries, query, id))
    .catch(error => {
      if (id !== requestId) return;
      status.textContent = 'Не вдалося завантажити дані. Перевір з’єднання та спробуй ще раз.';
      console.error(error);
    });
}, 500);

input.addEventListener('input', event => {
  const query = event.target.value.trim();
  clearButton.hidden = !query;
  clearResults();
  if (!query) {
    searchCountries.cancel();
    requestId += 1;
    return;
  }
  searchCountries(query);
});

clearButton.addEventListener('click', () => {
  input.value = '';
  clearButton.hidden = true;
  searchCountries.cancel();
  requestId += 1;
  clearResults();
  input.focus();
});
