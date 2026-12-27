import { BlogService } from '../services/blogService.js';

class BlogPageController {
  constructor() {
    this.container = document.getElementById('blog-grid');
    if (this.container) this.init();
  }

  async init() {
    this.renderSkeletons();

    const { data, error } = await BlogService.getPublishedPosts();

    if (error) {
      this.renderError(error);
      return;
    }

    if (!data || data.length === 0) {
      this.renderEmptyState();
      return;
    }

    this.renderPosts(data);
  }

  renderSkeletons() {
    const count = window.innerWidth >= 1024 ? 6 : window.innerWidth >= 640 ? 4 : 3;
    this.container.innerHTML = Array(count).fill(`
      <article class="skeleton-card" aria-hidden="true">
        <div class="skeleton-img skeleton-anim"></div>
        <div class="skeleton-text-container">
          <div class="skeleton-line short skeleton-anim"></div>
          <div class="skeleton-line title skeleton-anim"></div>
          <div class="skeleton-line full skeleton-anim"></div>
          <div class="skeleton-line full skeleton-anim"></div>
          <div class="skeleton-line short skeleton-anim"></div>
        </div>
      </article>
    `).join('');
  }

  renderEmptyState() {
    const state = document.createElement('div');
    state.className = 'blog-state-container';

    const heading = document.createElement('h2');
    heading.textContent = 'No stories published yet';

    const message = document.createElement('p');
    message.className = 'blog-state-message';
    message.textContent = "We're preparing our latest industry insights and updates. Check back soon for fresh content.";

    state.append(heading, message);
    this.container.replaceChildren(state);
  }

  renderError(messageText) {
    const state = document.createElement('div');
    state.className = 'blog-state-container';
    state.setAttribute('role', 'alert');

    const heading = document.createElement('h2');
    heading.textContent = 'Unable to load blog posts';

    const message = document.createElement('p');
    message.className = 'blog-state-message';
    message.textContent = messageText;

    const retry = document.createElement('button');
    retry.className = 'btn-outline focus-ring';
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', () => window.location.reload());

    state.append(heading, message, retry);
    this.container.replaceChildren(state);
  }

  renderPosts(posts) {
    const cards = document.createDocumentFragment();

    posts.forEach((post, index) => {
      const card = document.createElement('article');
      card.className = `blog-card reveal-on-scroll${index === 0 ? ' blog-card--featured' : ''}`;

      const imageUrl = this.getSafeImageUrl(post.image_url);
      if (imageUrl) {
        const imageWrapper = document.createElement('div');
        imageWrapper.className = 'blog-card__image-wrapper';

        const image = document.createElement('img');
        image.className = 'blog-card__image';
        image.src = imageUrl;
        image.alt = post.title;
        image.loading = index === 0 ? 'eager' : 'lazy';
        image.decoding = 'async';
        if (index === 0) image.fetchPriority = 'high';
        image.addEventListener('error', () => {
          imageWrapper.remove();
          card.classList.add('blog-card--no-image');
        }, { once: true });
        imageWrapper.append(image);
        card.append(imageWrapper);
      } else {
        card.classList.add('blog-card--no-image');
      }

      const content = document.createElement('div');
      content.className = 'blog-card__content';

      const metadata = document.createElement('div');
      metadata.className = 'blog-card__meta';
      if (index === 0) {
        const badge = document.createElement('span');
        badge.className = 'blog-card__badge';
        badge.textContent = 'Latest article';
        metadata.append(badge);
      }

      const date = this.createDate(post.published_at);
      if (date) metadata.append(date);
      if (metadata.childElementCount) content.append(metadata);

      const title = document.createElement('h2');
      title.className = 'blog-card__title';
      title.textContent = post.title;

      const excerpt = document.createElement('p');
      excerpt.className = 'blog-card__excerpt';
      excerpt.textContent = this.getExcerpt(post.excerpt, post.content);

      const link = document.createElement('a');
      link.className = 'blog-card__read-more';
      link.href = `/blog/${encodeURIComponent(post.slug)}/`;
      link.setAttribute('aria-label', `Read article: ${post.title}`);
      link.textContent = 'Read article';

      content.append(title, excerpt, link);
      card.append(content);
      cards.append(card);
    });

    this.container.replaceChildren(cards);
    this.observeNewCards();
  }

  createDate(value) {
    if (!value) return null;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    const wrapper = document.createElement('span');
    wrapper.className = 'blog-card__date';

    const time = document.createElement('time');
    time.dateTime = date.toISOString();
    time.textContent = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);

    wrapper.append(time);
    return wrapper;
  }

  getExcerpt(excerpt, content) {
    const text = (excerpt || content || '').replace(/\s+/g, ' ').trim();
    if (text.length <= 180) return text;
    return `${text.slice(0, 177).trimEnd()}...`;
  }

  getSafeImageUrl(value) {
    if (!value) return null;

    try {
      const url = new URL(value);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch {
      return null;
    }
  }

  observeNewCards() {
    const cards = this.container.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
      cards.forEach(card => card.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    cards.forEach(card => observer.observe(card));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new BlogPageController();
});
