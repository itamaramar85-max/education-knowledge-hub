(() => {
  const { categories, lessons } = window.educationContent;
  const grid = document.querySelector('.grid');
  const filters = document.querySelector('.filters');
  const parsedLessons = [];
  const counts = {};

  for (const lesson of lessons) {
    const category = categories[lesson.category];
    const tile = document.createElement('details');
    tile.className = 'topic';
    tile.id = lesson.id;
    tile.dataset.cat = lesson.category;
    tile.style.setProperty('--accent', category.color);
    // The markup is maintained in the repository by the project's editors.
    tile.innerHTML = lesson.markup;
    tile.querySelector('.category').textContent = category.name;
    counts[lesson.category] = (counts[lesson.category] || 0) + 1;
    parsedLessons.push(tile);
  }
  grid.append(...parsedLessons);

  const allCategories = [['all', { name: 'כל הנושאים' }], ...Object.entries(categories)];
  for (const [key, category] of allCategories) {
    const button = document.createElement('button');
    const isAll = key === 'all';
    button.type = 'button';
    button.dataset.filter = key;
    button.setAttribute('aria-pressed', String(isAll));
    button.classList.toggle('active', isAll);
    if (!isAll) button.style.setProperty('--accent', category.color);
    button.textContent = category.name + ' · ' + (isAll ? lessons.length : counts[key] || 0);
    filters.append(button);
  }

  const stats = document.querySelectorAll('.stat b');
  stats[0].textContent = lessons.length;
  stats[1].textContent = Object.keys(categories).length;
  stats[2].textContent = grid.querySelectorAll('[data-copy]').length;
  document.getElementById('count').textContent = lessons.length + ' נושאים זמינים';
})();
