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
if(document.documentElement.lang==='bn'){const pairs={'About':'পরিচিতি','Projects':'প্রজেক্ট','Publications':'প্রকাশনা','Outreach':'আউটরিচ','Certificates':'সার্টিফিকেট','Contact':'যোগাযোগ','About & Career':'পরিচিতি ও ক্যারিয়ার','Projects & Innovation':'প্রজেক্ট ও উদ্ভাবন','Clubs & Outreach':'ক্লাব ও আউটরিচ','Trophy Room':'অর্জন','Event Gallery':'ইভেন্ট গ্যালারি','Quick view':'দ্রুত দেখুন','Explore with guide ↗':'গাইডের সঙ্গে ঘুরুন ↗'};document.querySelectorAll('.topbar nav a,.room-nav button,.panel-head h2,#quickView,#startTour,#quickPanel nav a').forEach(e=>{const t=e.textContent.trim();if(pairs[t])e.textContent=pairs[t]})}})();
