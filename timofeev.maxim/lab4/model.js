export class Library {
  constructor(name, books = []) {
    this.name = name;
    this.books = books.map((book) => ({...book}));
  }

  addBook(book) {
    this.books.push({...book});
  }

  removeBook(title) {
    const index = this.books.findIndex((book) => book.title === title);
    if (index === -1) {
      return false;
    }
    this.books.splice(index, 1);
    return true;
  }

  get booksCount() {
    return this.books.length;
  }
}

export function groupBooksByGenre(libraries) {
  const result = new Map();
  for (const item of libraries) {
    for (const book of item.books) {
      if (!result.has(book.genre)) {
        result.set(book.genre, []);
      }
      result.get(book.genre).push(book);
    }
  }
  return result;
}

export function getUniqueAuthors(libraries) {
  return [
    ...new Set(
      libraries.flatMap((item) => item.books.map((book) => book.author)),
    ),
  ];
}

export function groupBooksByYear(libraries) {
  const result = new Map();
  for (const item of libraries) {
    for (const book of item.books) {
      if (!result.has(Number(book.year))) {
        result.set(Number(book.year), []);
      }
      result.get(Number(book.year)).push(book);
    }
  }
  return result;
}

export function getUniqueYears(libraries) {
  return [
    ...new Set(
      libraries.flatMap((item) => item.books.map((book) => Number(book.year))),
    ),
  ].sort((a, b) => a - b);
}

export function findBooksByAuthor(libraries, author) {
  const normalizedAuthor = author.trim().toLocaleLowerCase('ru');
  return libraries
    .flatMap((item) => item.books)
    .filter((book) => book.author.toLocaleLowerCase('ru') === normalizedAuthor);
}

export {findBooksByAuthor as getBooksByAuthor};
