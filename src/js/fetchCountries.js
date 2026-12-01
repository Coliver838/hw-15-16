const BASE_URL = 'https://restcountries.com/v3.1/name/';


export default function fetchCountries(searchQuery) {
  const query = searchQuery.trim();
  if (!query) return Promise.resolve([]);

  const fields = 'name,capital,population,languages,flags';
  const url = `${BASE_URL}${encodeURIComponent(query)}?fields=${fields}`;

  return fetch(url).then(response => {
    if (!response.ok) {
      if (response.status === 404) return [];
      throw new Error(`Помилка запиту (${response.status})`);
    }
    return response.json();
  });
}
