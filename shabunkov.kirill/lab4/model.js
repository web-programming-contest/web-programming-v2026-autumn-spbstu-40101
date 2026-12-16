export class User {
  constructor(id, name, friends = []) {
    this.id = id;
    this.name = name;
    this.friends = [...friends];
  }

  addFriend(friendId) {
    if (friendId !== this.id && !this.friends.includes(friendId)) {
      this.friends.push(friendId);
    }
  }

  removeFriend(friendId) {
    this.friends = this.friends.filter((id) => id !== friendId);
  }

  get friendCount() {
    return this.friends.length;
  }
}

export function groupUsersByFriendCount(users) {
  const groups = new Map();

  for (const user of users) {
    const count = user.friendCount;
    const group = groups.get(count) ?? [];

    group.push(user);
    groups.set(count, group);
  }

  return groups;
}

export function getUniqueFriends(users) {
  return [...new Set(users.flatMap((user) => user.friends))];
}

export function findUsersWithFriend(users, friendId) {
  return users.filter((user) => user.friends.includes(friendId));
}

export function findUsersAboveFriendCount(users, minimumCount) {
  return users.filter((user) => user.friendCount > minimumCount);
}

export function findUsersWithoutFriends(users) {
  return users.filter((user) => user.friendCount === 0);
}
