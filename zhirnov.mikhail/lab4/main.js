import {Restaurant} from './model.js';

const STORAGE_KEY = 'restaurants';
const DELAY_MS = 300;

const list = document.querySelector('[data-testid="entity-list"]');
const restaurantForm = document.querySelector('[data-testid="entity-form"]');
const dishForm = document.querySelector('.dish-form');
const restaurantSelect = dishForm.elements.restaurant;
const emptyMessage = document.querySelector('.empty-message');

let restaurants = loadRestaurants();

function loadRestaurants() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return data.map((item) => new Restaurant(item.name, item.menu, item.id));
  } catch {
    return [];
  }
}

function saveRestaurants() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
}

function runAsync(action) {
  return new Promise((resolve) => {
    setTimeout(() => {
      action();
      saveRestaurants();
      render();
      resolve();
    }, DELAY_MS);
  });
}

function addRestaurant(name) {
  return runAsync(() => {
    restaurants.push(new Restaurant(name));
  });
}

function removeRestaurant(id) {
  return runAsync(() => {
    restaurants = restaurants.filter((restaurant) => restaurant.id !== id);
  });
}

function addDish(restaurantId, dish) {
  return runAsync(() => {
    restaurants
      .find((restaurant) => restaurant.id === restaurantId)
      ?.addDish(dish);
  });
}

function removeDish(restaurantId, dishName) {
  return runAsync(() => {
    restaurants
      .find((restaurant) => restaurant.id === restaurantId)
      ?.removeDish(dishName);
  });
}

function createButton(text, testId, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.dataset.testid = testId;
  button.addEventListener('click', onClick);
  return button;
}

function createDishItem(restaurant, dish) {
  const item = document.createElement('li');
  item.className = 'dish';

  const text = document.createElement('span');
  text.textContent = `${dish.name} — ${dish.price} ₽`;

  const deleteButton = createButton('Удалить блюдо', 'delete-dish', () => {
    removeDish(restaurant.id, dish.name);
  });

  item.append(text, deleteButton);
  return item;
}

function createCard(restaurant) {
  const card = document.createElement('article');
  card.className = 'restaurant-card';
  card.dataset.testid = 'entity-card';

  const title = document.createElement('h3');
  title.className = 'restaurant-name';
  title.textContent = restaurant.name;

  const count = document.createElement('p');
  count.className = 'menu-count';
  count.textContent = `Позиций в меню: ${restaurant.menuSize}`;

  const menu = document.createElement('ul');
  menu.className = 'menu';
  menu.append(
    ...restaurant.menu.map((dish) => createDishItem(restaurant, dish)),
  );

  const deleteButton = createButton('Удалить ресторан', 'delete-entity', () => {
    removeRestaurant(restaurant.id);
  });

  card.append(title, count, menu, deleteButton);
  return card;
}

function renderSelect() {
  const selected = restaurantSelect.value;
  restaurantSelect.replaceChildren(
    ...restaurants.map((restaurant) => {
      const option = document.createElement('option');
      option.value = restaurant.id;
      option.textContent = restaurant.name;
      return option;
    }),
  );
  if (restaurants.some((restaurant) => restaurant.id === selected)) {
    restaurantSelect.value = selected;
  }
}

function render() {
  list.replaceChildren(...restaurants.map(createCard));
  renderSelect();
  emptyMessage.hidden = restaurants.length > 0;
}

restaurantForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = restaurantForm.elements.name.value.trim();
  if (!name) {
    return;
  }
  restaurantForm.reset();
  addRestaurant(name);
});

dishForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const restaurantId = dishForm.elements.restaurant.value;
  const name = dishForm.elements.dishName.value.trim();
  const price = Number(dishForm.elements.price.value);
  if (!restaurantId || !name || Number.isNaN(price) || price < 0) {
    return;
  }
  dishForm.elements.dishName.value = '';
  dishForm.elements.price.value = '';
  addDish(restaurantId, {name, price});
});

render();
