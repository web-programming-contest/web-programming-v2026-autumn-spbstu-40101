import {User} from './model.js';

const ASYNC_DELAY_MS = 100;
const LOCAL_STORAGE_KEY = 100;

const userListAnchor = document.querySelector('[data-testid="entity-list"]');
const addUserFormAnchor = document.querySelector('[data-testid="entity-form"]');
const messageAnchor = document.querySelector('[data-testid="message"]');

const users = loadUsers();

function printMessage(msg) {
  messageAnchor.textContent = msg;
}
function loadUsers() {
  try {
    const data = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY));
    const res = data.map((user) => new User(user.id, user.name, user.friends));
    userListAnchor.replaceChildren();
    for (const user of res) {
      userListAnchor.append(renderUser(user));
    }
    return res;
  } catch {
    return [];
  }
}
function dumpUsers() {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(users));
}

function renderFriend(user, fid) {
  const result = document.createElement('li');
  result.id = `friend-${user.id}-${fid}`;
  const friend = users.find((u) => u.id === fid);
  result.textContent = `Пользователь: ${friend.name} (id ${fid})`;
  const deleteButton = document.createElement('button');
  deleteButton.textContent = 'Удалить друга';
  deleteButton.onclick = (event) => removeFriendAction(event, user, fid);
  result.append(deleteButton);
  return result;
}
function renderUser(user) {
  const card = document.createElement('article');
  card.dataset.testid = 'entity-card';
  card.id = `user-${user.id}`;
  card.className = 'user';
  const name = document.createElement('h2');
  name.textContent = user.name;
  const id = document.createElement('p');
  id.textContent = `id: ${user.id}`;
  const friendsHeader = document.createElement('h3');
  friendsHeader.textContent = 'Друзья';
  name.textContent = user.name;
  const friends = document.createElement('ul');
  friends.id = `user-${user.id}-friends`;
  for (const fid of user.friends) {
    friends.append(renderFriend(user, fid));
  }
  const addFriendForm = document.createElement('form');
  addFriendForm.id = `add-friend-form-${user.id}`;
  const fidInput = document.createElement('input');
  fidInput.type = 'number';
  fidInput.name = 'id';
  const addFriendButton = document.createElement('button');
  addFriendButton.type = 'submit';
  addFriendButton.textContent = 'Добавить друга';
  addFriendForm.append(fidInput, addFriendButton);
  addFriendForm.addEventListener('submit', (event) =>
    addFriendAction(event, user),
  );

  const deleteButton = document.createElement('button');
  deleteButton.dataset.testid = 'delete-entity';
  deleteButton.textContent = 'Удалить пользователя';
  deleteButton.onclick = (event) => removeUserAction(event, user);
  card.append(name, id, friendsHeader, friends, addFriendForm, deleteButton);
  return card;
}

function executeWithDelay(cb) {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      try {
        resolve(cb());
      } catch (err) {
        reject(err);
      }
    }, ASYNC_DELAY_MS),
  );
}

function removeFriendAction(event, user, fid) {
  event.preventDefault();

  executeWithDelay(() => {
    if (user.removeFriend(fid)) {
      dumpUsers();
      document.getElementById(`friend-${user.id}-${fid}`).remove();
    }
  }).catch((err) => printMessage(err.message));
}
function addFriendAction(event, user) {
  event.preventDefault();
  const form = document.getElementById(`add-friend-form-${user.id}`);
  const data = new FormData(form);
  const fid = parseInt(data.get('id'), 10);
  executeWithDelay(() => {
    if (!user.addFriend(fid)) {
      printMessage('Друг уже существует');
      return;
    }
    dumpUsers();
    document
      .getElementById(`user-${user.id}-friends`)
      .append(renderFriend(user, fid));
  }).catch((err) => printMessage(err.message));
}
function removeUserAction(event, user) {
  event.preventDefault();

  executeWithDelay(() => {
    const index = users.indexOf(user);
    if (index !== -1) {
      users.splice(index, 1);
      dumpUsers();
      document.getElementById(`user-${user.id}`).remove();
    }
  }).catch((err) => printMessage(err.message));
}
function addUserAction(event) {
  event.preventDefault();
  const data = new FormData(addUserFormAnchor);
  const id = parseInt(data.get('id'), 10);
  const name = String(data.get('name'));
  executeWithDelay(() => {
    if (users.some((user) => user.id === id)) {
      printMessage('Пользователь уже существует');
      return;
    }
    const newUser = new User(id, name);
    users.push(newUser);
    dumpUsers();
    userListAnchor.append(renderUser(newUser));
  }).catch((err) => printMessage(err.message));
}
addUserFormAnchor.addEventListener('submit', addUserAction);
