/* =======================================================================
   I18N.JS — Maneja el idioma actual (ES/EN) y ofrece una función corta
   t(obj) para leer el texto correcto de cualquier { es, en } en config.js.
   No necesitas tocar este archivo.
   ======================================================================= */

let currentLang = (CONFIG.language && CONFIG.language.default === "en") ? "en" : "es";

// Lee el texto correcto según el idioma actual.
// Acepta { es:"...", en:"..." } o un string plano (por compatibilidad).
function t(field){
  if(field == null) return "";
  if(typeof field === "string") return field;
  return field[currentLang] || field.es || field.en || "";
}

function ui(key){
  const dict = CONFIG.ui[currentLang] || CONFIG.ui.es;
  return dict[key] || "";
}

function toggleLang(){
  currentLang = currentLang === "es" ? "en" : "es";
  document.documentElement.lang = currentLang;
  updateLangButton();
  renderAll();
  // Recargar comentarios cuando cambia el idioma
  if(window.loadComments && typeof window.loadComments === 'function'){
    window.loadComments();
  }
}

function updateLangButton(){
  const btn = document.getElementById('langBtn');
  if(!btn) return;
  btn.classList.toggle('is-en', currentLang === 'en');
  document.getElementById('langEs').classList.toggle('active', currentLang === 'es');
  document.getElementById('langEn').classList.toggle('active', currentLang === 'en');
}
