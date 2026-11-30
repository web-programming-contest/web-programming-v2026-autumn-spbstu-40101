import {
  Library,
  groupBooksByGenre,
  getUniqueAuthors,
  groupBooksByYear,
  getUniqueYears,
} from './model.js';

const STORAGE_KEY = 'lab4-variant1-libraries';
const initialLibraries = [
  new Library('Классика', [
    {
      title: 'Мастер и Маргарита',
      author: 'Михаил Булгаков',
      year: 1967,
      genre: 'Роман',
    },
    {
      title: 'Преступление и наказание',
      author: 'Фёдор Достоевский',
      year: 1866,
      genre: 'Роман',
    },
    {
      title: 'Собачье сердце',
      author: 'Михаил Булгаков',
      year: 1925,
      genre: 'Сатира',
    },
  ]),
  new Library('Фантастика', [
    {title: 'Дюна', author: 'Фрэнк Герберт', year: 1965, genre: 'Фантастика'},
    {
      title: '451 градус по Фаренгейту',
      author: 'Рэй Брэдбери',
      year: 1953,
      genre: 'Антиутопия',
    },
  ]),
];

const libraries = loadLibraries();
let activeLibraryIndex = 0;

const elements = {
  libraryForm: document.querySelector('#library-form'),
  libraryName: document.querySelector('#library-name'),
  libraryTabs: document.querySelector('#library-tabs'),
  libraryCount: document.querySelector('#library-count'),
  bookForm: document.querySelector('#book-form'),
  bookList: document.querySelector('#book-list'),
  bookCount: document.querySelector('#book-count'),
  activeTitle: document.querySelector('#active-library-title'),
  emptyState: document.querySelector('#empty-state'),
  authorSearch: document.querySelector('#author-search'),
  genreFilter: document.querySelector('#genre-filter'),
  yearFilter: document.querySelector('#year-filter'),
  authorsStat: document.querySelector('#authors-stat'),
  genresStat: document.querySelector('#genres-stat'),
  yearsStat: document.querySelector('#years-stat'),
  status: document.querySelector('#status-message'),
};

function loadLibraries() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      return saved.map((item) => new Library(item.name, item.books || []));
    }
  } catch {
    return initialLibraries;
  }
  return initialLibraries;
}

function saveLibraries() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(libraries));
  } catch {
    showStatus('Не удалось сохранить изменения в браузере.');
  }
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (symbol) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
      })[symbol],
  );
}

function delay(operation) {
  return new Promise((resolve) => setTimeout(() => resolve(operation()), 250));
}

function showStatus(message) {
  elements.status.textContent = message;
  elements.status.classList.add('visible');
  clearTimeout(showStatus.timer);
  showStatus.timer = setTimeout(
    () => elements.status.classList.remove('visible'),
    2600,
  );
}

function renderLibraryTabs() {
  elements.libraryCount.textContent = libraries.length;
  elements.libraryTabs.innerHTML = libraries
    .map(
      (item, index) => `
    <div class="library-tab-wrap" data-testid="entity-card">
      <button class="library-tab ${index === activeLibraryIndex ? 'active' : ''}" data-library-index="${index}" type="button">
        <span>${escapeHtml(item.name)}</span><small>${item.booksCount}</small>
      </button>
      <button class="remove-library" data-testid="delete-entity" data-remove-library="${index}" type="button" aria-label="Удалить библиотеку ${escapeHtml(item.name)}" title="Удалить библиотеку">×</button>
    </div>
  `,
    )
    .join('');
}

function renderFilters() {
  const currentGenre = elements.genreFilter.value;
  const currentYear = elements.yearFilter.value;
  const genres = [...groupBooksByGenre(libraries).keys()].sort((a, b) =>
    a.localeCompare(b, 'ru'),
  );
  const years = getUniqueYears(libraries);
  elements.genreFilter.innerHTML = `<option value="">Все жанры</option>${genres.map((genre) => `<option value="${escapeHtml(genre)}">${escapeHtml(genre)}</option>`).join('')}`;
  elements.yearFilter.innerHTML = `<option value="">Все годы</option>${years.map((year) => `<option value="${year}">${year}</option>`).join('')}`;
  elements.genreFilter.value = genres.includes(currentGenre)
    ? currentGenre
    : '';
  elements.yearFilter.value = years.includes(Number(currentYear))
    ? currentYear
    : '';
}

function renderBooks() {
  const activeLibrary = libraries[activeLibraryIndex];
  if (!activeLibrary) {
    elements.activeTitle.textContent = 'Нет библиотек';
    elements.bookCount.textContent = '0 книг';
    elements.bookList.innerHTML = '';
    elements.emptyState.hidden = false;
    elements.emptyState.querySelector('h3').textContent =
      'Создайте первую библиотеку';
    elements.emptyState.querySelector('p').textContent =
      'После этого в неё можно будет добавлять книги.';
    return;
  }

  elements.activeTitle.textContent = activeLibrary.name;
  elements.bookCount.textContent = `${activeLibrary.booksCount} ${pluralize(activeLibrary.booksCount, 'книга', 'книги', 'книг')}`;
  const query = elements.authorSearch.value.trim().toLocaleLowerCase('ru');
  const genre = elements.genreFilter.value;
  const year = elements.yearFilter.value;
  const visibleBooks = activeLibrary.books.filter(
    (book) =>
      book.author.toLocaleLowerCase('ru').includes(query) &&
      (!genre || book.genre === genre) &&
      (!year || Number(book.year) === Number(year)),
  );

  elements.bookList.innerHTML = visibleBooks
    .map(
      (book) => `
    <article class="book-card">
      <div class="book-cover" data-genre="${escapeHtml(book.genre)}">
        <span class="cover-top">BOOK COLLECTION</span>
        <span class="cover-title">${escapeHtml(book.title)}</span>
        <span class="cover-author">${escapeHtml(book.author)}</span>
        <span class="cover-year">${escapeHtml(book.year)}</span>
      </div>
      <div class="book-info">
        <span class="genre-tag">${escapeHtml(book.genre)}</span>
        <h3>${escapeHtml(book.title)}</h3>
        <p class="book-author">${escapeHtml(book.author)}</p>
        <p class="book-year">Год издания: ${escapeHtml(book.year)}</p>
        <button class="button button-danger button-small" type="button" data-remove-book="${escapeHtml(book.title)}">Удалить книгу</button>
      </div>
    </article>
  `,
    )
    .join('');

  elements.emptyState.hidden = visibleBooks.length > 0;
  if (!visibleBooks.length) {
    elements.emptyState.querySelector('h3').textContent = activeLibrary.books
      .length
      ? 'Ничего не найдено'
      : 'В этой библиотеке пока нет книг';
    elements.emptyState.querySelector('p').textContent = activeLibrary.books
      .length
      ? 'Измените параметры поиска или фильтры.'
      : 'Добавьте первую книгу с помощью формы выше.';
  }
}

function pluralize(number, one, few, many) {
  const mod10 = number % 10;
  const mod100 = number % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return one;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return few;
  }
  return many;
}

function renderStats() {
  const authors = getUniqueAuthors(libraries);
  const genres = groupBooksByGenre(libraries);
  const years = getUniqueYears(libraries);
  const byYear = groupBooksByYear(libraries);
  elements.authorsStat.textContent = authors.length;
  elements.genresStat.textContent = genres.size;
  elements.yearsStat.textContent = years.length;
  elements.authorsStat.title = authors.join(', ') || 'Нет авторов';
  elements.genresStat.title = [...genres.keys()].join(', ') || 'Нет жанров';
  elements.yearsStat.title =
    [...byYear.keys()].sort((a, b) => a - b).join(', ') || 'Нет годов';
}

function render() {
  renderLibraryTabs();
  renderFilters();
  renderBooks();
  renderStats();
  saveLibraries();
}

elements.libraryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = elements.libraryName.value.trim();
  if (!name) {
    return;
  }
  if (
    libraries.some(
      (item) =>
        item.name.toLocaleLowerCase('ru') === name.toLocaleLowerCase('ru'),
    )
  ) {
    showStatus('Библиотека с таким названием уже существует.');
    return;
  }
  const button = elements.libraryForm.querySelector('button');
  button.disabled = true;
  await delay(() => {
    libraries.push(new Library(name));
    activeLibraryIndex = libraries.length - 1;
  });
  elements.libraryName.value = '';
  button.disabled = false;
  render();
  showStatus('Библиотека добавлена.');
});

elements.libraryTabs.addEventListener('click', async (event) => {
  const tab = event.target.closest('[data-library-index]');
  const remove = event.target.closest('[data-remove-library]');
  if (tab) {
    activeLibraryIndex = Number(tab.dataset.libraryIndex);
    elements.authorSearch.value = '';
    elements.genreFilter.value = '';
    elements.yearFilter.value = '';
    render();
  }
  if (remove) {
    const index = Number(remove.dataset.removeLibrary);
    const removedName = libraries[index]?.name;
    if (!removedName) {
      return;
    }
    await delay(() => libraries.splice(index, 1));
    activeLibraryIndex = Math.max(
      0,
      Math.min(activeLibraryIndex, libraries.length - 1),
    );
    render();
    showStatus('Библиотека удалена.');
  }
});

elements.bookForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const activeLibrary = libraries[activeLibraryIndex];
  if (!activeLibrary) {
    showStatus('Сначала создайте библиотеку.');
    return;
  }
  const formData = new FormData(elements.bookForm);
  const book = {
    title: String(formData.get('title')).trim(),
    author: String(formData.get('author')).trim(),
    year: Number(formData.get('year')),
    genre: String(formData.get('genre')).trim(),
  };
  if (
    !book.title ||
    !book.author ||
    !book.genre ||
    !Number.isInteger(book.year) ||
    book.year < 1 ||
    book.year > 2100
  ) {
    showStatus('Проверьте заполнение полей книги.');
    return;
  }
  if (
    activeLibrary.books.some(
      (item) =>
        item.title.toLocaleLowerCase('ru') ===
        book.title.toLocaleLowerCase('ru'),
    )
  ) {
    showStatus('Книга с таким названием уже есть в этой библиотеке.');
    return;
  }
  const button = elements.bookForm.querySelector('button');
  button.disabled = true;
  await delay(() => activeLibrary.addBook(book));
  elements.bookForm.reset();
  button.disabled = false;
  render();
  showStatus('Книга добавлена.');
});

elements.bookList.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-remove-book]');
  if (!button) {
    return;
  }
  const activeLibrary = libraries[activeLibraryIndex];
  const title = button.dataset.removeBook;
  button.disabled = true;
  await delay(() => activeLibrary?.removeBook(title));
  render();
  showStatus('Книга удалена.');
});

elements.authorSearch.addEventListener('input', renderBooks);
elements.genreFilter.addEventListener('change', renderBooks);
elements.yearFilter.addEventListener('change', renderBooks);

render();
