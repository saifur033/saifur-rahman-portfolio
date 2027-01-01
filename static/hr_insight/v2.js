(()=>{const q=s=>document.querySelector(s);let saved=[];try{saved=JSON.parse(localStorage.getItem('sr-shortlist')||'[]');if(!Array.isArray(saved))saved=[]}catch{};document.querySelectorAll('.shortlist').forEach(b=>{if(saved.some(x=>x.key===b.dataset.key)){b.textContent='✓ Saved';b.setAttribute('aria-pressed','true')}});
const search = q('#sr-project-search');
if (search) {
  const buttons = document.querySelectorAll('#projectFilters button');
  const cards = document.querySelectorAll('#projects-list .project-card');
  const reset = q('#clear-projects');
  function filterProjects() {
    const category = q('#projectFilters .active').dataset.filter;
    const terms = search.value.trim().toLowerCase().split(/\s+/);
    let count = 0;
    for (const card of cards) {
      const text = (card.textContent + ' ' + card.dataset.keywords).toLowerCase();
      card.hidden = (category !== 'all' && card.dataset.category !== category)
        || !terms.every(term => text.includes(term));
      if (!card.hidden) count++;
    }
    const study = q('#hr-insight');
    if (study) study.hidden = q('#attrition').hidden;
    q('#sr-search-count').textContent = count ? count + (count === 1 ? ' project' : ' projects') : 'No matching projects';
    reset.hidden = count > 0 || !cards.length;
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    for (const option of buttons) {
      option.classList.toggle('active', option === button);
      option.setAttribute('aria-pressed', String(option === button));
    }
    filterProjects();
  }));
  search.addEventListener('input', filterProjects);
  reset.addEventListener('click', () => {
    search.value = '';
    buttons[0].click();
    search.focus();
  });
  filterProjects();
}
})();
