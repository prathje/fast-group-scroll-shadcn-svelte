import adapter from '@sveltejs/adapter-static';

// GitHub Pages serves project sites from /<repo>, so the deploy workflow passes the
// repository name in. Locally BASE_PATH is unset and the site lives at the root.
const base = process.env.BASE_PATH ?? '';

export default {
  kit: {
    adapter: adapter({ fallback: '404.html' }),
    paths: { base }
  }
};
