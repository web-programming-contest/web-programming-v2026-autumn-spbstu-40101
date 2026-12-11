function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export class Restaurant {
  constructor(name, menu = [], id = createId()) {
    this.name = name;
    this.menu = menu.map((dish) => ({name: dish.name, price: dish.price}));
    this.id = id;
  }

  addDish(dish) {
    this.menu.push({name: dish.name, price: dish.price});
  }

  removeDish(dishName) {
    this.menu = this.menu.filter((dish) => dish.name !== dishName);
  }

  get menuSize() {
    return this.menu.length;
  }
}

export function groupRestaurantsByMenuSize(restaurants) {
  const groups = new Map();
  for (const restaurant of restaurants) {
    const size = restaurant.menuSize;
    if (!groups.has(size)) {
      groups.set(size, []);
    }
    groups.get(size).push(restaurant);
  }
  return groups;
}

export function getUniqueDishes(restaurants) {
  const names = new Set();
  for (const restaurant of restaurants) {
    for (const dish of restaurant.menu) {
      names.add(dish.name);
    }
  }
  return [...names];
}

export function findRestaurantsByDish(restaurants, dishName) {
  return restaurants.filter((restaurant) =>
    restaurant.menu.some((dish) => dish.name === dishName),
  );
}

function getPriceRange(price) {
  if (price < 500) {
    return '0-499';
  }
  if (price < 1000) {
    return '500-999';
  }
  return '1000+';
}

export function groupDishesByPriceRange(restaurants) {
  const groups = new Map();
  for (const restaurant of restaurants) {
    for (const dish of restaurant.menu) {
      const range = getPriceRange(dish.price);
      if (!groups.has(range)) {
        groups.set(range, []);
      }
      groups.get(range).push({
        name: dish.name,
        price: dish.price,
        restaurant: restaurant.name,
      });
    }
  }
  return groups;
}

export function findRestaurantsWithMostExpensiveDish(restaurants) {
  let maxPrice = -Infinity;
  for (const restaurant of restaurants) {
    for (const dish of restaurant.menu) {
      maxPrice = Math.max(maxPrice, dish.price);
    }
  }
  return restaurants.filter((restaurant) =>
    restaurant.menu.some((dish) => dish.price === maxPrice),
  );
}
