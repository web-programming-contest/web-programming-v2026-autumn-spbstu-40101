import {User} from './model.js';

const STORAGE_KEY = 'lab4-users';
const ASYNC_DELAY = 400;

const userForm = document.querySelector('[data-testid="entity-form"]');
const friendForm = document.querySelector('[data-testid="friend-form"]');
const entityList = document.querySelector('[data-testid="entity-list"]');
const emptyMessage = document.querySelector('[data-testid="empty-message"]');
const statusElement = document.querySelector('[data-testid="status"]');
const userSelect = friendForm.elements.userId;
const friendSelect = friendForm.elements.friendId;

let users = loadUsers();

function loadUsers() {
  try {
    const savedUsers = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');

    if (!Array.isArray(savedUsers)) {
      return [];
    }

    return savedUsers.map((user) => new User(user.id, user.name, user.friends));
  } catch (error) {
    console.error('Не удалось загрузить пользователей:', error);
    return [];
  }
}

function saveUsers() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function waitForOperation() {
  return new Promise((resolve) => {
    setTimeout(resolve, ASYNC_DELAY);
  });
}

function setStatus(message, isError = false) {
  statusElement.textContent = message;
  statusElement.classList.toggle('status-error', isError);
}

function createPlaceholder(text) {
  const option = document.createElement('option');

  option.value = '';
  option.textContent = text;

  return option;
}

function createUserOption(user) {
  const option = document.createElement('option');

  option.value = String(user.id);
  option.textContent = `${user.name} (ID: ${user.id})`;

  return option;
}

function updateFriendOptions() {
  const selectedUserId = userSelect.value;
  const selectedFriendId = friendSelect.value;

  userSelect.replaceChildren(createPlaceholder('Выберите пользователя'));
  friendSelect.replaceChildren(createPlaceholder('Выберите друга'));

  for (const user of users) {
    userSelect.append(createUserOption(user));
    friendSelect.append(createUserOption(user));
  }

  userSelect.value = selectedUserId;
  friendSelect.value = selectedFriendId;
}

function getFriendDescription(user) {
  if (user.friendCount === 0) {
    return 'Друзей нет';
  }

  const friendNames = user.friends.map((friendId) => {
    const friend = users.find((item) => item.id === friendId);

    if (friend) {
      return `${friend.name} (ID: ${friend.id})`;
    }

    return `ID: ${friendId}`;
  });

  return `Друзья: ${friendNames.join(', ')}`;
}

function renderUsers() {
  entityList.replaceChildren();
  emptyMessage.hidden = users.length > 0;

  for (const user of users) {
    const card = document.createElement('article');
    const heading = document.createElement('h3');
    const identifier = document.createElement('p');
    const friends = document.createElement('p');
    const deleteButton = document.createElement('button');

    card.className = 'user-card';
    card.setAttribute('data-testid', 'entity-card');

    heading.textContent = user.name;
    identifier.textContent = `ID: ${user.id}`;
    friends.textContent = getFriendDescription(user);

    deleteButton.className = 'danger-button';
    deleteButton.type = 'button';
    deleteButton.textContent = 'Удалить пользователя';
    deleteButton.setAttribute('data-testid', 'delete-entity');

    deleteButton.addEventListener('click', async () => {
      deleteButton.disabled = true;
      await removeUser(user.id);
    });

    card.append(heading, identifier, friends, deleteButton);
    entityList.append(card);
  }

  updateFriendOptions();
}

async function addUser(id, name) {
  await waitForOperation();

  if (!Number.isInteger(id) || id < 1) {
    throw new Error('ID должен быть положительным целым числом.');
  }

  if (name.length < 2) {
    throw new Error('Имя должно содержать не менее двух символов.');
  }

  if (users.some((user) => user.id === id)) {
    throw new Error(`Пользователь с ID ${id} уже существует.`);
  }

  users.push(new User(id, name));
  saveUsers();
  renderUsers();
  setStatus(`Пользователь ${name} добавлен.`);
}

async function removeUser(id) {
  await waitForOperation();

  const removedUser = users.find((user) => user.id === id);

  users = users.filter((user) => user.id !== id);

  for (const user of users) {
    user.removeFriend(id);
  }

  saveUsers();
  renderUsers();

  if (removedUser) {
    setStatus(`Пользователь ${removedUser.name} удалён.`);
  }
}

async function updateFriendship(userId, friendId, action) {
  await waitForOperation();

  const user = users.find((item) => item.id === userId);
  const friend = users.find((item) => item.id === friendId);

  if (!user || !friend) {
    throw new Error('Выбранный пользователь не найден.');
  }

  if (userId === friendId) {
    throw new Error('Нельзя добавить пользователя в друзья самому себе.');
  }

  if (action === 'add') {
    user.addFriend(friendId);
    setStatus(`${friend.name} добавлен в друзья пользователю ${user.name}.`);
  } else {
    user.removeFriend(friendId);
    setStatus(`${friend.name} удалён из друзей пользователя ${user.name}.`);
  }

  saveUsers();
  renderUsers();
}

userForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(userForm);
  const id = Number(formData.get('id'));
  const name = String(formData.get('name')).trim();

  try {
    await addUser(id, name);
    userForm.reset();
  } catch (error) {
    setStatus(error.message, true);
  }
});

friendForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(friendForm);
  const userId = Number(formData.get('userId'));
  const friendId = Number(formData.get('friendId'));
  const action = event.submitter?.dataset.action ?? 'add';

  try {
    await updateFriendship(userId, friendId, action);
  } catch (error) {
    setStatus(error.message, true);
  }
});

renderUsers();
