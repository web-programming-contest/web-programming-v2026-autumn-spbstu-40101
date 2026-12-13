export class BlogPost {
  constructor(id, title, tags = [], comments = []) {
    this.id = id;
    this.title = title;
    this.tags = tags;
    this.comments = comments;
  }

  addTag(tag) {
    if (!this.tags.includes(tag)) {
      this.tags.push(tag);
    }
  }

  removeTag(tag) {
    this.tags = this.tags.filter((t) => t !== tag);
  }

  addComment(comment) {
    this.comments.push(comment);
  }

  get commentCount() {
    return this.comments.length;
  }
}

export function groupPostsByTag(posts) {
  const map = new Map();
  posts.forEach((post) => {
    (post.tags || []).forEach((tag) => {
      if (!map.has(tag)) {
        map.set(tag, []);
      }
      map.get(tag).push(post);
    });
  });
  return map;
}

export function getUniqueTags(posts) {
  const set = new Set();
  posts.forEach((post) => {
    (post.tags || []).forEach((tag) => set.add(tag));
  });
  return set;
}

export function groupPostsByCommentCount(posts) {
  const map = new Map();
  posts.forEach((post) => {
    const count =
      typeof post.commentCount === 'number'
        ? post.commentCount
        : (post.comments || []).length;
    if (!map.has(count)) {
      map.set(count, []);
    }
    map.get(count).push(post);
  });
  return map;
}

export function findPostsByTag(posts, tag) {
  return posts.filter((post) => (post.tags || []).includes(tag));
}

export function getCommentAuthors(posts) {
  const authors = [];
  posts.forEach((post) => {
    (post.comments || []).forEach((comment) => {
      authors.push(comment.author);
    });
  });
  return authors;
}
