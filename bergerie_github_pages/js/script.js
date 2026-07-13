/* =======================================================================
   SCRIPT.JS — Lógica de la página. No necesitas editar este archivo para
   cambiar textos, colores, logo, ícono o productos: todo eso vive en
   config.js (y las traducciones ES/EN también viven ahí).
   ======================================================================= */

let cart = [];
const state = {};
let countdownIntervalId = null;
let galleryAutoplayId = null;

function boxerSVG(hex){
  return `<svg viewBox="0 0 120 90" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 10 H110 V30 Q110 45 95 50 L80 88 H62 L60 52 H60 L58 88 H40 L25 50 Q10 45 10 30 Z" fill="${hex}"/>
    <rect x="10" y="8" width="100" height="10" fill="${hex}" opacity="0.7"/>
  </svg>`;
}

function mediaMarkup(imageUrl, hex){
  return imageUrl ? `<img src="${imageUrl}" alt="">` : boxerSVG(hex);
}

/* ---------- CARRUSEL DE IMÁGENES POR PRODUCTO ---------- */

// Devuelve la lista de fotos a mostrar para un producto + color dado.
// Prioridad: fotos del color > foto única del color > fotos del producto > foto única del producto.
function getProductImages(p, c){
  if(c && c.images && c.images.length) return c.images;
  if(c && c.image) return [c.image];
  if(p.images && p.images.length) return p.images;
  if(p.image) return [p.image];
  return [];
}

// Arma el bloque de carrusel puro (pista + flechas + puntitos), sin ícono
// de respaldo. Si solo hay 1 foto, no muestra flechas ni puntitos.
function buildCarouselHTML(pid, images, activeIdx, letterbox){
  if(!images || images.length === 0) return '';
  const slides = images.map(src => letterbox
    ? `<div class="carousel-slide"><div class="slide-bg" style="background-image:url('${src}')"></div><img src="${src}" alt=""></div>`
    : `<div class="carousel-slide"><img src="${src}" alt=""></div>`
  ).join('');
  const controls = images.length > 1 ? `
      <button class="carousel-arrow carousel-prev" onclick="event.stopPropagation(); shiftSlide('${pid}', -1)" aria-label="Foto anterior">‹</button>
      <button class="carousel-arrow carousel-next" onclick="event.stopPropagation(); shiftSlide('${pid}', 1)" aria-label="Foto siguiente">›</button>
      <div class="carousel-dots">${images.map((_,i)=>`<button class="carousel-dot ${i===activeIdx?'active':''}" onclick="event.stopPropagation(); goToSlide('${pid}', ${i})" aria-label="Foto ${i+1}"></button>`).join('')}</div>
    ` : '';
  return `
    <div class="carousel" data-pid="${pid}">
      <div class="carousel-track" id="track-${pid}" style="transform:translateX(-${activeIdx*100}%)">
        ${slides}
      </div>
      ${controls}
    </div>
  `;
}

// Arma el carrusel de una TARJETA DE PRODUCTO. Si no hay fotos, cae al
// ícono SVG de respaldo; si hay solo 1, muestra la foto sola (sin flechas).
function carouselMarkup(pid, images, hex, activeIdx){
  if(!images || images.length === 0) return boxerSVG(hex);
  if(images.length === 1) return `<img src="${images[0]}" alt="">`;
  return buildCarouselHTML(pid, images, activeIdx);
}

function shiftSlide(pid, delta){
  const s = state[pid];
  const len = s.images.length;
  s.imgIndex = (s.imgIndex + delta + len) % len;
  updateCarousel(pid);
}

function goToSlide(pid, idx){
  state[pid].imgIndex = idx;
  updateCarousel(pid);
}

function updateCarousel(pid){
  const s = state[pid];
  const track = document.getElementById('track-'+pid);
  if(track) track.style.transform = `translateX(-${s.imgIndex*100}%)`;
  const carouselEl = track ? track.closest('.carousel') : null;
  if(carouselEl){
    carouselEl.querySelectorAll('.carousel-dot').forEach((d,i)=> d.classList.toggle('active', i===s.imgIndex));
  }
  if(pid === 'gallery'){
    updateGalleryExtras(s.imgIndex);
  }
}

// Deslizar con el dedo (touch) en el carrusel
function initCarouselSwipe(){
  document.addEventListener('touchstart', (e) => {
    const track = e.target.closest('.carousel-track');
    if(!track) return;
    const pid = track.closest('.carousel').dataset.pid;
    swipeState = { pid, startX: e.touches[0].clientX };
  }, { passive:true });

  document.addEventListener('touchend', (e) => {
    if(!swipeState) return;
    const dx = e.changedTouches[0].clientX - swipeState.startX;
    if(Math.abs(dx) > 40){
      shiftSlide(swipeState.pid, dx < 0 ? 1 : -1);
    }
    swipeState = null;
  }, { passive:true });
}
let swipeState = null;

/* ---------- RENDER: GALERÍA / CARRUSEL GENERAL (debajo del temporizador) ---------- */
function renderGallery(){
  const section = document.getElementById('gallerySection');
  if(!section) return;
  const g = CONFIG.gallery;
  if(!g || !g.enabled || !g.images || g.images.length === 0){
    section.style.display = 'none';
    if(galleryAutoplayId) clearInterval(galleryAutoplayId);
    return;
  }
  section.style.display = '';
  document.getElementById('galleryTitle').textContent = t(g.title);
  state['gallery'] = { images: g.images, imgIndex: 0 };

  const wrap = document.getElementById('galleryCarouselWrap');
  wrap.innerHTML = buildCarouselHTML('gallery', g.images, 0, true);

  // Contador "01 / 06" + barra de progreso de autoplay (solo si hay 2+ fotos)
  if(g.images.length > 1){
    const counter = document.createElement('div');
    counter.className = 'gallery-counter';
    counter.innerHTML = `<b id="galleryCounterCurrent">01</b> / ${String(g.images.length).padStart(2,'0')}`;
    wrap.appendChild(counter);

    const progress = document.createElement('div');
    progress.className = 'gallery-progress';
    progress.innerHTML = `<div class="gallery-progress-bar" id="galleryProgressBar"></div>`;
    wrap.appendChild(progress);
  }

  // Franja de miniaturas
  const thumbsWrap = document.getElementById('galleryThumbs');
  if(thumbsWrap){
    if(g.images.length > 1){
      thumbsWrap.style.display = '';
      thumbsWrap.innerHTML = g.images.map((src,i) => `
        <div class="gallery-thumb ${i===0?'active':''}" onclick="goToSlide('gallery', ${i})">
          <img src="${src}" alt="">
        </div>
      `).join('');
    } else {
      thumbsWrap.style.display = 'none';
      thumbsWrap.innerHTML = '';
    }
  }

  initGalleryAutoplay();
}

// Autoplay con barra de progreso. Se reinicia cada vez que el usuario
// navega manualmente (flechas, puntitos o miniaturas), así el avance
// automático nunca "pelea" con el clic del usuario.
function initGalleryAutoplay(){
  if(galleryAutoplayId) clearInterval(galleryAutoplayId);
  const s = state['gallery'];
  if(!s || s.images.length <= 1) return;

  const DURATION = 5000; // ms por foto
  let start = Date.now();
  const bar = document.getElementById('galleryProgressBar');
  if(bar){ bar.style.transition = 'none'; bar.style.width = '0%'; }

  galleryAutoplayId = setInterval(() => {
    const elapsed = Date.now() - start;
    if(bar) bar.style.width = Math.min(100, (elapsed/DURATION)*100) + '%';
    if(elapsed >= DURATION){
      start = Date.now();
      shiftSlide('gallery', 1);
    }
  }, 60);
}

// Pausa el autoplay al pasar el mouse sobre la galería, lo retoma al salir
function initGalleryHoverPause(){
  const media = document.getElementById('galleryCarouselWrap');
  if(!media) return;
  media.addEventListener('mouseenter', () => { if(galleryAutoplayId) clearInterval(galleryAutoplayId); });
  media.addEventListener('mouseleave', () => initGalleryAutoplay());
}

// Sincroniza el contador "01 / 06" y la miniatura activa cuando cambia
// el slide de la galería, y reinicia el temporizador de autoplay.
//
// FIX: antes se usaba activeThumb.scrollIntoView(...), lo cual —en
// combinación con el header "sticky" y el scroll-behavior:smooth del
// CSS— podía hacer que el navegador reposicionara el scroll VERTICAL
// de toda la página cada vez que cambiaba la foto (cada 5s por el
// autoplay). Ahora se calcula manualmente el scrollLeft del propio
// contenedor de miniaturas (#galleryThumbs), así solo se mueve esa
// franja horizontal y nunca el scroll de la página.
function updateGalleryExtras(idx){
  const counterCurrent = document.getElementById('galleryCounterCurrent');
  if(counterCurrent) counterCurrent.textContent = String(idx+1).padStart(2,'0');

  const thumbsWrap = document.getElementById('galleryThumbs');
  if(thumbsWrap){
    thumbsWrap.querySelectorAll('.gallery-thumb').forEach((th,i) => th.classList.toggle('active', i===idx));
    const activeThumb = thumbsWrap.children[idx];
    if(activeThumb){
      const targetLeft = activeThumb.offsetLeft
        - (thumbsWrap.clientWidth / 2)
        + (activeThumb.clientWidth / 2);
      thumbsWrap.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }

  initGalleryAutoplay();
}

/* ---------- RENDER: MARCA / NAV / FOOTER ---------- */
function renderBrand(){
  const name = CONFIG.brand.name.toUpperCase();

  if(CONFIG.brand.logoImage){
    document.getElementById('navLogoIcon').innerHTML = "";
    document.getElementById('navLogoText').innerHTML = `<img src="${CONFIG.brand.logoImage}" alt="${name}">`;
    document.getElementById('footLogo').innerHTML = `<img src="${CONFIG.brand.logoImage}" alt="${name}">`;
  } else {
    document.getElementById('navLogoIcon').textContent = CONFIG.brand.icon || "";
    document.getElementById('navLogoText').textContent = name;
    document.getElementById('footLogo').innerHTML =
      (CONFIG.brand.icon ? `<span class="logo-icon">${CONFIG.brand.icon}</span>` : "") +
      `<span class="logo-text">${name}</span>`;
  }

  document.getElementById('footTagline').textContent = t(CONFIG.brand.tagline);
  document.getElementById('footWhats').textContent = "+" + CONFIG.contact.whatsappNumber;
  document.getElementById('footEmail').textContent = CONFIG.contact.email;
  document.title = name.charAt(0) + name.slice(1).toLowerCase() + " — Boxers";
}

function renderNavStrings(){
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const map = {
      "nav.catalog": ui('navCatalog'),
      "nav.story": ui('navStory'),
      "nav.comments": ui('navComments'),
      "nav.contact": ui('navContact'),
      "nav.order": ui('navOrder'),
      "foot.whatsapp": ui('footWhatsapp'),
      "foot.email": ui('footEmail'),
      "drawer.title": ui('drawerTitle'),
      "drawer.total": ui('drawerTotal'),
      "drawer.sendWhats": ui('drawerSendWhats'),
      "drawer.sendEmail": ui('drawerSendEmail'),
      "drawer.note": ui('drawerNote'),
      "comments.title": ui('commentsTitle'),
      "comments.subtitle": ui('commentsSubtitle'),
      "comments.name": ui('commentsName'),
      "comments.email": ui('commentsEmail'),
      "comments.message": ui('commentsMessage'),
      "comments.rating": ui('commentsRating'),
      "comments.submit": ui('commentsSubmit'),
      "comments.loading": ui('commentsLoading'),
      "comments.noComments": ui('commentsNoComments'),
      "comments.error": ui('commentsError')
    };
    if(map[key] !== undefined) el.textContent = map[key];
  });
}

/* ---------- RENDER: HERO / BANNER ---------- */
function renderHero(){
  const hero = document.getElementById('heroSection');
  if(CONFIG.hero.bannerImage){
    hero.style.backgroundImage = `url('${CONFIG.hero.bannerImage}')`;
    hero.classList.add('has-image');
  }
  document.getElementById('heroEyebrow').textContent = t(CONFIG.hero.eyebrow);
  document.getElementById('heroTitle').innerHTML =
    `${t(CONFIG.hero.titleLine1)}<br>${t(CONFIG.hero.titleLine2)}`;
  document.getElementById('heroLead').textContent = t(CONFIG.hero.lead);
  document.getElementById('heroCta').textContent = t(CONFIG.hero.ctaText);
}

/* ---------- RENDER: CATÁLOGO INTRO ---------- */
function renderCatalogHead(){
  document.getElementById('catalogTitle').textContent = t(CONFIG.catalog.title);
  document.getElementById('catalogNote').textContent = t(CONFIG.catalog.note);
}

/* ---------- RENDER: HISTORIA / ABOUT ---------- */
function renderAbout(){
  document.getElementById('aboutEyebrow').textContent = t(CONFIG.about.eyebrow);
  document.getElementById('aboutTitle').textContent = t(CONFIG.about.title);
  document.getElementById('aboutText').textContent = t(CONFIG.about.text);
  document.getElementById('aboutStats').innerHTML = CONFIG.about.stats.map(s => `
    <div class="stat"><b>${s.value}</b><span>${t(s.label)}</span></div>
  `).join('');
}

/* ---------- RENDER: PRODUCTOS ---------- */
function renderProducts(){
  CONFIG.products.forEach(p => {
    const prevSize = state[p.id] ? state[p.id].size : "M";
    const prevColorIdx = state[p.id] ? state[p.id].colorIdx : 0;
    const c = p.colors[prevColorIdx] || p.colors[0];
    const images = getProductImages(p, c);
    state[p.id] = { colorIdx: prevColorIdx, hex: c.hex, images: images, imgIndex: 0, size: prevSize, qty: (state[p.id] ? state[p.id].qty : 1) };
  });

  const grid = document.getElementById('productGrid');
  grid.innerHTML = CONFIG.products.map((p, idx) => {
    const s = state[p.id];
    return `
    <div class="card reveal" data-pid="${p.id}">
      <div class="card-media" style="background:${s.hex}22" id="media-${p.id}">
        <span class="fold-mark">N° ${String(idx+1).padStart(2,'0')}</span>
        <div class="media-shine"></div>
        ${carouselMarkup(p.id, s.images, s.hex, s.imgIndex)}
      </div>
      <div class="card-body">
        <h3>${t(p.name)}</h3>
        <div class="price">$${p.price} USD</div>
        <div class="desc">${t(p.desc)}</div>

        <div>
          <span class="field-label">${ui('fieldColor')}</span>
          <div class="swatches">
            ${p.colors.map((c,i)=>`<div class="swatch ${i===s.colorIdx?'active':''}" style="background:${c.hex}" data-color="${t(c.name)}" onclick="selectColor('${p.id}', ${i}, this)"></div>`).join('')}
          </div>
        </div>

        <div>
          <span class="field-label">${ui('fieldSize')}</span>
          <div class="sizes">
            ${CONFIG.sizes.map((sz,i)=>`<button class="size-btn ${sz===s.size?'active':''}" onclick="selectSize('${p.id}', '${sz}', this)">${sz}</button>`).join('')}
          </div>
        </div>

        <div>
          <span class="field-label">${ui('fieldQty')}</span>
          <div class="qty-row">
            <div class="qty-control">
              <button onclick="changeQty('${p.id}', -1)">−</button>
              <span id="qty-${p.id}">${s.qty}</span>
              <button onclick="changeQty('${p.id}', 1)">+</button>
            </div>
          </div>
        </div>

        <button class="add-btn" id="add-${p.id}" onclick="addToCart('${p.id}')">${ui('addBtn')}</button>
      </div>
    </div>
  `;
  }).join('');

  observeReveals();
}

/* ---------- INTERACCIONES DE PRODUCTO ---------- */
function selectColor(pid, idx, el){
  const p = CONFIG.products.find(x=>x.id===pid);
  const c = p.colors[idx];
  state[pid].colorIdx = idx;
  state[pid].hex = c.hex;
  state[pid].images = getProductImages(p, c);
  state[pid].imgIndex = 0;
  el.parentElement.querySelectorAll('.swatch').forEach(s=>s.classList.remove('active'));
  el.classList.add('active');
  const media = document.getElementById('media-'+pid);
  media.style.background = c.hex + "22";
  const idx2 = CONFIG.products.findIndex(x=>x.id===pid);
  media.innerHTML = `<span class="fold-mark">N° ${String(idx2+1).padStart(2,'0')}</span><div class="media-shine"></div>` + carouselMarkup(pid, state[pid].images, c.hex, 0);
}

function selectSize(pid, size, el){
  state[pid].size = size;
  el.parentElement.querySelectorAll('.size-btn').forEach(s=>s.classList.remove('active'));
  el.classList.add('active');
}

function changeQty(pid, delta){
  const q = Math.max(1, state[pid].qty + delta);
  state[pid].qty = q;
  document.getElementById('qty-'+pid).textContent = q;
}

/* ---------- CARRITO ---------- */
function addToCart(pid){
  const p = CONFIG.products.find(x=>x.id===pid);
  const s = state[pid];
  const c = p.colors[s.colorIdx];
  cart.push({
    id: pid, name: t(p.name), price: p.price,
    color: t(c.name), size: s.size, qty: s.qty, image: (s.images && s.images[0]) || null, hex: c.hex
  });
  const btn = document.getElementById('add-'+pid);
  btn.textContent = ui('addedBtn');
  btn.classList.add('added');
  burst(btn);
  setTimeout(()=>{ btn.textContent = ui('addBtn'); btn.classList.remove('added'); }, 1200);
  renderCart();
  pulseCart();
}

function removeFromCart(index){
  cart.splice(index,1);
  renderCart();
}

function renderCart(){
  const container = document.getElementById('drawerItems');
  document.getElementById('cartCount').textContent = cart.length;
  if(cart.length === 0){
    container.innerHTML = `<div class="empty-cart">${ui('emptyCart')}</div>`;
    document.getElementById('cartTotal').textContent = "$0";
    return;
  }
  let total = 0;
  container.innerHTML = cart.map((item, i) => {
    total += item.price * item.qty;
    return `
    <div class="drawer-item">
      <div class="di-media" style="background:#f2efe6">${mediaMarkup(item.image, item.hex || '#C6A15B')}</div>
      <div class="di-info">
        <h4>${item.name}</h4>
        <div class="di-meta">${item.color} · ${ui('sizeLabel')} ${item.size} · x${item.qty} · $${item.price*item.qty}</div>
        <button class="di-remove" onclick="removeFromCart(${i})">${ui('remove')}</button>
      </div>
    </div>`;
  }).join('');
  document.getElementById('cartTotal').textContent = "$" + total + " USD";
}

function toggleDrawer(open){
  document.getElementById('drawer').classList.toggle('open', open);
  document.getElementById('overlay').classList.toggle('open', open);
}

function buildOrderText(){
  if(cart.length === 0) return null;
  let lines = [`${ui('orderTitle')} ${CONFIG.brand.name.toUpperCase()}:`, ""];
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.qty;
    lines.push(`• ${item.name} — ${item.color}, ${ui('sizeLabel').toLowerCase()} ${item.size}, x${item.qty} — $${item.price*item.qty}`);
  });
  lines.push("");
  lines.push(`${ui('orderTotalLabel')}: $${total} USD`);
  lines.push("");
  lines.push(ui('orderName'));
  lines.push(ui('orderAddress'));
  return lines.join("\n");
}

function sendOrder(channel){
  const text = buildOrderText();
  if(!text){
    alert(ui('alertEmpty'));
    return;
  }
  if(channel === 'whatsapp'){
    const url = `https://wa.me/${CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  } else {
    // Abre Gmail directamente en el navegador (más rápido que el
    // cliente de correo predeterminado del sistema, como Outlook).
    const subject = encodeURIComponent(`${ui('orderTitle')} — ${CONFIG.brand.name.toUpperCase()}`);
    const body = encodeURIComponent(text);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONFIG.contact.email)}&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank');
  }
}

/* ---------- RENDER: BARRA DE PROMOCIÓN ---------- */
function renderAnnouncement(){
  document.getElementById('announceBar').textContent = t(CONFIG.announcement);
}

/* ---------- RENDER: BENEFICIOS ---------- */
function renderBenefits(){
  document.getElementById('benefitsRow').innerHTML = CONFIG.benefits.map((b, i) => `
    <div class="benefit-item reveal">
      <div class="b-icon">${String(i+1).padStart(2,'0')}</div>
      <h4>${t(b.title)}</h4>
      <p>${t(b.text)}</p>
    </div>
  `).join('');
  observeReveals();
}

/* ---------- RENDER: TEMPORIZADOR DE OFERTA (COUNTDOWN) ---------- */
function renderCountdown(){
  const section = document.getElementById('countdownSection');
  if(!CONFIG.countdown || !CONFIG.countdown.enabled){
    section.style.display = 'none';
    if(countdownIntervalId) clearInterval(countdownIntervalId);
    return;
  }
  section.style.display = '';

  document.getElementById('countdownLabel').textContent = t(CONFIG.countdown.label);
  document.getElementById('countdownCta').textContent = t(CONFIG.countdown.ctaText);
  document.getElementById('cdDaysLabel').textContent = t(CONFIG.countdown.units.days);
  document.getElementById('cdHoursLabel').textContent = t(CONFIG.countdown.units.hours);
  document.getElementById('cdMinutesLabel').textContent = t(CONFIG.countdown.units.minutes);
  document.getElementById('cdSecondsLabel').textContent = t(CONFIG.countdown.units.seconds);

  if(countdownIntervalId) clearInterval(countdownIntervalId);
  updateCountdownTick();
  countdownIntervalId = setInterval(updateCountdownTick, 1000);
}

function updateCountdownTick(){
  let target = new Date(CONFIG.countdown.targetDate).getTime();
  const now = Date.now();
  let diff = target - now;

  // Si ya pasó la fecha y hay reinicio automático configurado,
  // recorre la fecha objetivo hacia adelante hasta encontrar el
  // próximo ciclo (así el temporizador nunca se queda en cero).
  if(diff <= 0 && CONFIG.countdown.autoRestartDays){
    const cycleMs = CONFIG.countdown.autoRestartDays * 24 * 60 * 60 * 1000;
    const cyclesPassed = Math.ceil(Math.abs(diff) / cycleMs);
    target += cyclesPassed * cycleMs;
    diff = target - now;
  }

  if(diff <= 0){
    setCountdownDigits(0, 0, 0, 0);
    clearInterval(countdownIntervalId);
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  setCountdownDigits(days, hours, minutes, seconds);
}

function setCountdownDigits(days, hours, minutes, seconds){
  document.getElementById('cdDays').textContent = String(days).padStart(2, '0');
  document.getElementById('cdHours').textContent = String(hours).padStart(2, '0');
  document.getElementById('cdMinutes').textContent = String(minutes).padStart(2, '0');
  document.getElementById('cdSeconds').textContent = String(seconds).padStart(2, '0');
}

/* ---------- RENDER: BOTÓN FLOTANTE WHATSAPP ---------- */
function renderWaFloat(){
  const text = encodeURIComponent(`${ui('waGreeting')} ${CONFIG.brand.name.toUpperCase()}.`);
  document.getElementById('waFloat').href = `https://wa.me/${CONFIG.contact.whatsappNumber}?text=${text}`;
}

/* ---------- RENDER: FAVICON ---------- */
function renderFavicon(){
  if(CONFIG.brand.favicon){
    document.getElementById('faviconLink').setAttribute('href', CONFIG.brand.favicon);
  }
}

/* ---------- RENDER: LOOKBOOK ---------- */
function renderLookbook(){
  const section = document.getElementById('lookbookSection');
  if(CONFIG.lookbook.image){
    section.style.backgroundImage = `url('${CONFIG.lookbook.image}')`;
  }
  document.getElementById('lookbookQuote').textContent = t(CONFIG.lookbook.quote);
  document.getElementById('lookbookAttr').textContent = t(CONFIG.lookbook.attribution);
}

/* ---------- RENDER: FOOTER (columnas, redes, pago) ---------- */
const FOOT_SOCIAL_ICONS = {
  facebook: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12.06C22 6.5 17.5 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94z"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.15" cy="6.85" r="1.05" fill="currentColor" stroke="none"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.82c-.9-.78-1.47-1.9-1.6-3.16h-3.03v13.44c0 1.7-1.38 3.08-3.08 3.08a3.08 3.08 0 0 1-1.16-5.94 3.06 3.06 0 0 1 1.16-.23c.28 0 .55.03.81.09v-3.09a6.1 6.1 0 0 0-.81-.05 6.1 6.1 0 1 0 6.1 6.1V9.4a9.1 9.1 0 0 0 5.31 1.71V8.08a5.7 5.7 0 0 1-3.7-2.26z"/></svg>`,
  whatsapp: `<svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 2C8.3 2 2 8.3 2 16c0 2.6.7 5.1 2 7.3L2 30l6.9-1.8c2.1 1.2 4.5 1.8 7.1 1.8 7.7 0 14-6.3 14-14S23.7 2 16 2zm0 25.5c-2.3 0-4.5-.6-6.4-1.8l-.5-.3-4.1 1.1 1.1-4-.3-.5c-1.3-2-2-4.3-2-6.7 0-6.6 5.4-12 12-12s12 5.4 12 12-5.4 12-12 12zm6.6-8.9c-.4-.2-2.2-1.1-2.5-1.2-.3-.1-.6-.2-.8.2s-.9 1.2-1.1 1.4-.4.3-.8.1c-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8.2-.2.4-.4.5-.6.2-.2.2-.4.3-.6.1-.2.1-.5 0-.7-.1-.2-.8-1.9-1.1-2.6-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.5s-1.2 1.2-1.2 2.9 1.2 3.3 1.4 3.6c.2.2 2.4 3.7 5.8 5.1.8.3 1.4.5 1.9.7.8.2 1.5.2 2.1.1.6-.1 2.2-.9 2.5-1.8.3-.9.3-1.6.2-1.8-.1-.2-.3-.3-.7-.5z"/></svg>`
};

// Insignias tipo tarjeta para métodos de pago (diseño propio simplificado,
// no son los logos oficiales de cada marca, pero se leen igual de claro).
const FOOT_PAYMENT_ICONS = {
  visa: `<svg viewBox="0 0 48 30" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="30" rx="4" fill="#1A1F71"/>
    <text x="24" y="19.5" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="700" font-size="12" fill="#F7F5EF">VISA</text>
  </svg>`,
  mastercard: `<svg viewBox="0 0 48 30" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="30" rx="4" fill="#16171B"/>
    <circle cx="20" cy="15" r="8" fill="#EB5C2E"/>
    <circle cx="28" cy="15" r="8" fill="#F2A900" fill-opacity="0.92"/>
  </svg>`,
  amex: `<svg viewBox="0 0 48 30" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="30" rx="4" fill="#1F72CD"/>
    <text x="24" y="18.5" text-anchor="middle" font-family="'Work Sans', Arial, sans-serif" font-weight="700" font-size="9.5" fill="#F7F5EF" letter-spacing="0.5">AMEX</text>
  </svg>`,
  diners: `<svg viewBox="0 0 48 30" xmlns="http://www.w3.org/2000/svg">
    <rect width="48" height="30" rx="4" fill="#F7F5EF"/>
    <circle cx="24" cy="15" r="9" fill="none" stroke="#0079BE" stroke-width="2.4"/>
    <rect x="21.5" y="9.5" width="5" height="11" rx="2.5" fill="#0079BE"/>
  </svg>`
};

function renderFooterExtra(){
  const f = CONFIG.footer;
  if(!f) return;

  // Columna "Información general"
  document.getElementById('footGeneralTitle').textContent = ui('footGeneralTitle');
  document.getElementById('footGeneralLinks').innerHTML = (f.general || []).map(item => `
    <li><a href="${item.url || '#'}">${t(item.text)}</a></li>
  `).join('');

  // Columna "Ventas al por mayor"
  document.getElementById('footWholesaleTitle').textContent = ui('footWholesaleTitle');
  const wLink = document.getElementById('footWholesaleLink');
  wLink.textContent = t(f.wholesale.linkText);
  wLink.href = f.wholesale.url || '#';

  // Redes sociales (solo se muestran los íconos configurados)
  const socialWrap = document.getElementById('footSocial');
  const socialLinks = [];
  if(f.social){
    if(f.social.facebook){
      socialLinks.push(`<a href="${f.social.facebook}" class="foot-social-icon" target="_blank" rel="noopener" aria-label="Facebook">${FOOT_SOCIAL_ICONS.facebook}</a>`);
    }
    if(f.social.instagram){
      socialLinks.push(`<a href="${f.social.instagram}" class="foot-social-icon" target="_blank" rel="noopener" aria-label="Instagram">${FOOT_SOCIAL_ICONS.instagram}</a>`);
    }
    if(f.social.tiktok){
      socialLinks.push(`<a href="${f.social.tiktok}" class="foot-social-icon" target="_blank" rel="noopener" aria-label="TikTok">${FOOT_SOCIAL_ICONS.tiktok}</a>`);
    }
    if(f.social.whatsapp){
      const waUrl = f.social.whatsapp === 'auto'
        ? `https://wa.me/${CONFIG.contact.whatsappNumber}`
        : f.social.whatsapp;
      socialLinks.push(`<a href="${waUrl}" class="foot-social-icon" target="_blank" rel="noopener" aria-label="WhatsApp">${FOOT_SOCIAL_ICONS.whatsapp}</a>`);
    }
  }
  socialWrap.innerHTML = socialLinks.join('');
  socialWrap.style.display = socialLinks.length ? '' : 'none';

  // Copyright + métodos de pago
  const currentYear = new Date().getFullYear();
  const yearRange = f.foundedYear && f.foundedYear < currentYear
    ? `${f.foundedYear} - ${currentYear}`
    : `${currentYear}`;
  document.getElementById('footRightsText').textContent =
    `© ${yearRange} ${CONFIG.brand.name.toUpperCase()}. ${ui('footRights')}`;

  document.getElementById('footPayment').innerHTML = (f.payments || [])
    .map(key => FOOT_PAYMENT_ICONS[key] ? `<span class="pay-card">${FOOT_PAYMENT_ICONS[key]}</span>` : '')
    .join('');
}

// Acordeón de columnas del footer (útil sobre todo en móvil)
function toggleFootCol(headBtn){
  const col = headBtn.closest('.foot-col');
  col.classList.toggle('collapsed');
}

/* ---------- RENDER TOTAL (llamado al inicio y al cambiar idioma) ---------- */
function renderAll(){
  renderAnnouncement();
  renderBrand();
  renderNavStrings();
  renderHero();
  renderCatalogHead();
  renderBenefits();
  renderCountdown();
  renderGallery();
  renderLookbook();
  renderAbout();
  renderProducts();
  renderCart();
  renderWaFloat();
  renderFooterExtra();
}

/* =======================================================================
   EFECTOS: iluminación e interactividad
   ======================================================================= */

// Spotlight que sigue el cursor en el hero
function initHeroSpotlight(){
  const hero = document.getElementById('heroSection');
  const glow = hero.querySelector('.hero-glow');
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    glow.style.setProperty('--mx', x + '%');
    glow.style.setProperty('--my', y + '%');
  });
}

// Revela tarjetas y bloques al hacer scroll
function observeReveals(){
  const els = document.querySelectorAll('.reveal:not(.in-view)');
  if(!('IntersectionObserver' in window)){
    els.forEach(el => el.classList.add('in-view'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

// Pequeño destello circular cuando se agrega algo al carrito
function burst(originEl){
  const rect = originEl.getBoundingClientRect();
  const dot = document.createElement('div');
  dot.className = 'burst-dot';
  dot.style.left = (rect.left + rect.width/2) + 'px';
  dot.style.top = (rect.top + rect.height/2) + 'px';
  document.body.appendChild(dot);
  setTimeout(() => dot.remove(), 700);
}

// El botón del carrito "late" cuando se agrega un producto
function pulseCart(){
  const btn = document.querySelector('.cart-btn');
  btn.classList.remove('pulse');
  void btn.offsetWidth;
  btn.classList.add('pulse');
}

// Ripple táctil en botones principales
function initRipples(){
  document.addEventListener('click', (e) => {
    const target = e.target.closest('.add-btn, .send-btn, .hero-cta, .cart-btn, .lang-btn, .size-btn, .submit-comment, .countdown-cta');
    if(!target) return;
    const rect = target.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    const size = Math.max(rect.width, rect.height) * 1.4;
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
  });
}

// Botón "volver arriba": aparece después de bajar un poco y sube con scroll suave
function scrollToTop(){
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initBackToTop(){
  const btn = document.getElementById('backToTop');
  if(!btn) return;
  const toggle = () => {
    btn.classList.toggle('show', window.scrollY > 250);
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
}

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.lang = currentLang;
  updateLangButton();
  renderFavicon();
  renderAll();
  initHeroSpotlight();
  initRipples();
  initBackToTop();
  initCarouselSwipe();
  initGalleryHoverPause();
});