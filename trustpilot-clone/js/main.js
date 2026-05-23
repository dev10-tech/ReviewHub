// ============================
// REVIEWHUB — MAIN JS
// ============================

const REVIEWS = [
  { name: "Scott Santos",    stars: 1, company: "1-800Accountant",  domain: "1800accountant.com",   title: "Disappointed with service delays", body: "Strong start on business filing, but significant failures in communication and follow-through on the personal tax preparation side.", date: "Apr 15, 2026" },
  { name: "Derek Wilson",    stars: 1, company: "Take5 Car Washes", domain: "take5carwashes.com",   title: "They charged my card without consent", body: "We were sold a membership and explicitly told it included 2 cars. Instead, they charged my card for a second vehicle without authorization.", date: "Apr 15, 2026" },
  { name: "Michael Brannon", stars: 5, company: "Soundbrenner",     domain: "soundbrenner.com",     title: "Awesome customer support!", body: "Giving 5 stars due to the awesome customer support. It took a bit longer than expected to receive but support stayed in contact with me.", date: "Apr 15, 2026" },
  { name: "Joseph Notarian", stars: 1, company: "KFC",              domain: "kfc.com",              title: "Old dried up chicken", body: "When I got home and opened the box of chicken it was old and dried up. So dry that the wings were nothing but dried skin.", date: "Apr 15, 2026" },
  { name: "Simran Randhawa", stars: 5, company: "Allstar Fuel Card", domain: "fuelcards.co.uk",     title: "Great fuel card experience", body: "The card is widely accepted and pricing has been competitive. Customer service stands out — Harriet Callender has been especially helpful.", date: "Apr 15, 2026" },
  { name: "Ahmed Musa",      stars: 1, company: "Coinpayu",         domain: "coinpayu.com",         title: "Site was good at first", body: "The site was good initially but now I don't recommend it. Payment delays and customer support are the worst I've ever encountered.", date: "Apr 14, 2026" },
  { name: "Jess Martinez",   stars: 5, company: "Renovita",         domain: "renovitaresearch.com", title: "Immediately charmed by them", body: "Everything shipped extremely fast and included gifts and a handwritten thank you — such a sweet touch. They go above and beyond.", date: "Apr 14, 2026" },
  { name: "Teresa Zeigler",  stars: 5, company: "Leather Creations", domain: "leathercreationsfurniture.com", title: "Excellent sofa cushion replacement", body: "Robert and Greg both assisted me. The team at the factory did a great job. It's a pleasure to do business with a company that has great customer service.", date: "Apr 14, 2026" },
  { name: "Theresa Adams",   stars: 1, company: "Pair Eyewear",     domain: "paireyewear.com",      title: "Haven't received my glasses in a month", body: "It will be a month in 2 days. Multiple emails sent with no explanation, only 'we are still processing your order.'", date: "Apr 14, 2026" },
];

const COLORS = ["#00b67a","#3b82f6","#7c3aed","#b45309","#dc2626","#0891b2","#059669","#d97706","#6366f1"];

function getInitials(name) {
  return name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();
}

function starsHTML(n) {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

function renderReviews() {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;

  grid.innerHTML = REVIEWS.map((r, i) => `
    <div class="review-card fade-in" style="animation-delay:${i * 0.06}s">
      <div class="review-header">
        <div class="reviewer-avatar" style="background:${COLORS[i % COLORS.length]}">${getInitials(r.name)}</div>
        <div>
          <div class="reviewer-name">${r.name}</div>
          <div class="review-stars">${starsHTML(r.stars)}</div>
        </div>
      </div>
      <div class="review-company-tag">🏢 ${r.company}</div>
      <div class="review-title">${r.title}</div>
      <div class="review-body">${r.body}</div>
      <div style="font-size:0.75rem;color:#9ca3af;margin-top:10px;">${r.date}</div>
    </div>
  `).join('');
}

// Search
function handleSearch(e) {
  if (e.key === 'Enter') doSearch();
}

function doSearch() {
  const q = document.getElementById('searchInput')?.value.trim();
  if (q) window.location.href = `search.html?q=${encodeURIComponent(q)}`;
}

// Mobile menu
function toggleMenu() {
  document.getElementById('mobileMenu')?.classList.toggle('open');
}

// Star picker
function initStarPicker() {
  const picks = document.querySelectorAll('.star-pick');
  picks.forEach((star, idx) => {
    star.addEventListener('click', () => {
      picks.forEach((s, i) => s.classList.toggle('active', i <= idx));
      const input = document.getElementById('ratingValue');
      if (input) input.value = idx + 1;
    });
    star.addEventListener('mouseenter', () => {
      picks.forEach((s, i) => s.classList.toggle('active', i <= idx));
    });
  });
  document.querySelector('.star-picker')?.addEventListener('mouseleave', () => {
    const val = document.getElementById('ratingValue')?.value || 0;
    picks.forEach((s, i) => s.classList.toggle('active', i < val));
  });
}

// Rating bars animation
function animateBars() {
  const bars = document.querySelectorAll('.bar-fill');
  bars.forEach(bar => {
    const target = bar.getAttribute('data-width');
    setTimeout(() => { bar.style.width = target + '%'; }, 200);
  });
}

// Toast notification
function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// Form submit handlers
function handleReviewSubmit(e) {
  e.preventDefault();
  const rating = document.getElementById('ratingValue')?.value;
  if (!rating || rating == 0) {
    showToast('⚠️ Please select a star rating');
    return;
  }
  showToast('✅ Review submitted successfully! Thank you.');
  setTimeout(() => window.location.href = 'index.html', 2000);
}

function handleLoginSubmit(e) {
  e.preventDefault();
  showToast('✅ Logged in successfully!');
  setTimeout(() => window.location.href = 'index.html', 1500);
}

function handleSignupSubmit(e) {
  e.preventDefault();
  showToast('🎉 Account created! Welcome to ReviewHub.');
  setTimeout(() => window.location.href = 'index.html', 1500);
}

// Search page
function renderSearchResults() {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('q') || '';
  const titleEl = document.getElementById('searchTitle');
  if (titleEl) titleEl.textContent = `Results for "${q}"`;

  const grid = document.getElementById('searchResults');
  if (!grid) return;

  const filtered = REVIEWS.filter(r =>
    r.company.toLowerCase().includes(q.toLowerCase()) ||
    r.body.toLowerCase().includes(q.toLowerCase())
  );

  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:#6b7280">
      <div style="font-size:3rem;margin-bottom:12px">🔍</div>
      <p>No results found for "<strong>${q}</strong>"</p>
      <p style="margin-top:8px;font-size:0.85rem">Try a different company name</p>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map((r, i) => `
    <div class="review-card fade-in" style="animation-delay:${i * 0.06}s">
      <div class="review-header">
        <div class="reviewer-avatar" style="background:${COLORS[i % COLORS.length]}">${getInitials(r.name)}</div>
        <div>
          <div class="reviewer-name">${r.name}</div>
          <div class="review-stars">${starsHTML(r.stars)}</div>
        </div>
      </div>
      <div class="review-company-tag">🏢 ${r.company}</div>
      <div class="review-title">${r.title}</div>
      <div class="review-body">${r.body}</div>
      <div style="font-size:0.75rem;color:#9ca3af;margin-top:10px;">${r.date}</div>
    </div>
  `).join('');
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderReviews();
  initStarPicker();
  animateBars();
  renderSearchResults();

  document.getElementById('reviewForm')?.addEventListener('submit', handleReviewSubmit);
  document.getElementById('loginForm')?.addEventListener('submit', handleLoginSubmit);
  document.getElementById('signupForm')?.addEventListener('submit', handleSignupSubmit);
});
