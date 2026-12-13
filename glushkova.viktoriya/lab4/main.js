import {BlogPost} from './model.js';

const STORAGE_KEY = 'blog_posts';
let posts = [];

function loadPosts() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    const parsed = JSON.parse(data);
    posts = parsed.map((p) => new BlogPost(p.id, p.title, p.tags, p.comments));
  } else {
    posts = [
      new BlogPost(
        1,
        'Первый пост',
        ['js', 'web'],
        [{author: 'Анна', text: 'Отличный пост!'}],
      ),
      new BlogPost(2, 'Второй пост', ['css'], []),
    ];
    savePosts();
  }
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function renderPosts() {
  const list = document.querySelector('[data-testid="entity-list"]');
  list.innerHTML = '';

  posts.forEach((post) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('data-testid', 'entity-card');

    card.innerHTML = `
      <span class="post-id">#${post.id}</span>
      <h2>${post.title}</h2>
      <div class="tags">
        ${post.tags
          .map(
            (tag) => `
          <span class="tag">
            ${tag}
            <button type="button" class="delete-tag" data-tag="${tag}">x</button>
          </span>
        `,
          )
          .join('')}
      </div>
      <div class="comments">
        ${post.comments
          .map((c) => `<p><b>${c.author}:</b> ${c.text}</p>`)
          .join('')}
        <p>Комментариев: ${post.commentCount}</p>
      </div>
      <form class="comment-form">
        <input type="text" name="author" placeholder="Автор" required />
        <input type="text" name="text" placeholder="Комментарий" required />
        <button type="submit">Добавить комментарий</button>
      </form>
      <button type="button" class="delete" data-testid="delete-entity">Удалить пост</button>
    `;

    card.querySelector('.delete').addEventListener('click', () => {
      setTimeout(() => {
        posts = posts.filter((p) => String(p.id) !== String(post.id));
        savePosts();
        renderPosts();
      }, 300);
    });

    card.querySelector('.comment-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const author = form.elements.author.value;
      const text = form.elements.text.value;
      setTimeout(() => {
        post.addComment({author, text});
        savePosts();
        renderPosts();
      }, 300);
    });

    card.querySelectorAll('.delete-tag').forEach((btn) => {
      btn.addEventListener('click', () => {
        setTimeout(() => {
          post.removeTag(btn.dataset.tag);
          savePosts();
          renderPosts();
        }, 300);
      });
    });

    list.appendChild(card);
  });
}

document
  .querySelector('[data-testid="entity-form"]')
  .addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const title = form.elements.title.value.trim();
    const idValue = form.elements.id.value.trim();

    if (!title) {
      return;
    }

    const numericIds = posts
      .map((p) => Number(p.id))
      .filter((n) => !Number.isNaN(n));
    const fallbackId = numericIds.length > 0 ? Math.max(...numericIds) + 1 : 1;
    const newId = idValue || fallbackId;

    setTimeout(() => {
      posts.push(new BlogPost(newId, title, [], []));
      savePosts();
      renderPosts();
      form.reset();
    }, 300);
  });

loadPosts();
renderPosts();
