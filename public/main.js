(function () {
  'use strict';

  /* ── Nav: transparent → frosted on scroll ── */
  const nav = document.getElementById('nav');
  function updateNav() {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });

  /* ── Mobile nav toggle ── */
  const toggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  toggle.addEventListener('click', function () {
    const open = this.getAttribute('aria-expanded') === 'true';
    this.setAttribute('aria-expanded', String(!open));
    navLinks.classList.toggle('open', !open);
  });
  navLinks.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      toggle.setAttribute('aria-expanded', 'false');
      navLinks.classList.remove('open');
    });
  });

  /* ── Fade-in sections on scroll ── */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-in').forEach(function (el) { io.observe(el); });

  /* ── GitHub repos ── */
  var grid = document.getElementById('repos-grid');

  fetch('https://api.github.com/users/joyceDS22/repos?sort=updated&per_page=12')
    .then(function (r) {
      if (!r.ok) throw new Error('GitHub API returned ' + r.status);
      return r.json();
    })
    .then(function (repos) {
      var public_repos = repos.filter(function (r) { return !r.fork; });
      if (!public_repos.length) {
        grid.innerHTML = '<p class="repos-status">No public repositories yet.</p>';
        return;
      }
      grid.innerHTML = public_repos.map(function (repo) {
        var desc = repo.description
          ? '<p class="repo-desc">' + esc(repo.description) + '</p>'
          : '<p class="repo-desc empty">No description</p>';
        var lang = repo.language
          ? '<span class="repo-lang"><span class="lang-dot" style="background:' + langColor(repo.language) + '"></span>' + esc(repo.language) + '</span>'
          : '';
        var stars = '<span class="repo-stars"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>' + repo.stargazers_count + '</span>';
        return '<a class="repo-card" href="' + esc(repo.html_url) + '" target="_blank" rel="noopener">'
          + '<span class="repo-name">' + esc(repo.name) + '</span>'
          + desc
          + '<span class="repo-meta">' + lang + stars + '</span>'
          + '</a>';
      }).join('');
    })
    .catch(function () {
      grid.innerHTML = '<p class="repos-status">Could not load repositories. <a href="https://github.com/joyceDS22" target="_blank" rel="noopener">View on GitHub →</a></p>';
    });

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function langColor(lang) {
    var map = {
      JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5',
      Java: '#b07219', HTML: '#e34c26', CSS: '#563d7c',
      Shell: '#89e051', Go: '#00ADD8', Rust: '#dea584',
      C: '#555555', 'C++': '#f34b7d', Ruby: '#701516',
      PHP: '#4F5D95', Swift: '#ffac45', Kotlin: '#A97BFF',
      Dart: '#00B4AB', 'C#': '#178600', Scala: '#c22d40',
    };
    return map[lang] || '#8b8b8b';
  }
}());
