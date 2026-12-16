export class User {
  constructor(id, name, friends = []) {
    this.id = id;
    this.name = name.trim();
    if (!name) {
      throw new TypeError('Имя обязательно должно присутствовать');
    }
    this.friends = [];
    friends.forEach((fid) => this.addFriend(fid));
  }
  addFriend(fid) {
    if (fid === this.id) {
      throw Error('Запрос на дружбу с самим собой');
    }
    if (!this.friends.includes(fid)) {
      this.friends.push(fid | 0);
      return true;
    }
    return false;
  }
  removeFriend(fid) {
    const index = this.friends.indexOf(fid);
    if (index !== -1) {
      this.friends.splice(index, 1);
      return true;
    }
    return false;
  }
  get friendCount() {
    return this.friends.length;
  }
}

export function groupUsersByFriendCount(users) {
  const res = {};
  for (const user of users) {
    (res[user.friendCount] ||= []).push(user);
  }
  return res;
}
export function getUniqueFriends(users) {
  return [...new Set(users.flatMap((user) => user.friends))];
}
export function findUsersWithFriend(users, fid) {
  return users.filter((user) => user.friends.includes(fid));
}
export function findUsersAboveFriendCount(users, count) {
  return users.filter((user) => user.friendCount > count);
}
export function findUsersWithoutFriends(users) {
  return users.filter((user) => user.friendCount === 0);
}
