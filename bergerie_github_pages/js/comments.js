/* =======================================================================
   COMMENTS.JS — Gestiona comentarios guardándolos en Firestore (Firebase).
   Los comentarios ahora se guardan en la nube: cualquier visitante que
   mande un comentario lo van a ver TODOS los demás, en tiempo real,
   sin necesidad de recargar la página.

   Requiere que en el HTML, ANTES de este archivo, estén cargados:
     <script src=".../firebase-app-compat.js"></script>
     <script src=".../firebase-firestore-compat.js"></script>
     <script src="js/firebase-config.js"></script>   (crea window.db)

   Incluye subida de fotos: arrastrar/soltar o elegir archivos, vista
   previa con opción de quitar, compresión automática antes de guardar
   y galería con lightbox dentro de cada comentario publicado.
   ======================================================================= */

const COMMENTS_COLLECTION = 'comments';

// ---- Configuración de fotos ----
const MAX_PHOTOS = 3;                 // máximo de fotos por comentario
const MAX_PHOTO_SIZE_MB = 5;          // tamaño máximo del archivo original
const PHOTO_MAX_DIMENSION = 900;      // px, se redimensiona antes de guardar
const PHOTO_QUALITY = 0.65;           // calidad JPEG de salida
// Nota: las fotos se guardan como texto (dataURL) dentro del documento de
// Firestore, y cada documento tiene un límite de ~1MB. Por eso aquí se
// bajó un poco el tamaño/calidad respecto a la versión con localStorage,
// para dejar margen de sobra con 3 fotos por comentario.

// Fotos seleccionadas (aún no enviadas), como dataURLs ya comprimidos
let selectedPhotos = [];

// Copia en memoria de los últimos comentarios recibidos de Firestore,
// para poder volver a pintarlos (ej. al cambiar de idioma) sin tener
// que volver a consultar la base de datos.
let commentsCache = [];

// Sanitizar HTML
function sanitizeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Validar email
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Formatear fecha (guardamos timestamp en milisegundos, tipo Date.now())
function formatDate(timestampMs) {
  if (!timestampMs) return currentLang === 'es' ? 'Hace poco' : 'Just now';
  try {
    const date = new Date(timestampMs);
    return date.toLocaleDateString(currentLang === 'es' ? 'es-ES' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (e) {
    return currentLang === 'es' ? 'Hace poco' : 'Just now';
  }
}

// Aviso no bloqueante: si alert() falla (por ejemplo dentro de un iframe o
// vista previa en sandbox que no permite diálogos), esto nunca debe tumbar
// el resto de la función que lo llama.
function safeAlert(message) {
  try {
    alert(message);
  } catch (e) {
    console.warn('No se pudo mostrar el alert (probablemente bloqueado por el entorno):', e);
  }
}

/* =========================================================================
   FOTOS — selección, compresión, previsualización y galería
   ========================================================================= */

// Redimensiona y comprime una imagen usando canvas, devuelve un dataURL JPEG
function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Archivo de imagen inválido'));
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > PHOTO_MAX_DIMENSION) {
          height = Math.round(height * (PHOTO_MAX_DIMENSION / width));
          width = PHOTO_MAX_DIMENSION;
        } else if (height > PHOTO_MAX_DIMENSION) {
          width = Math.round(width * (PHOTO_MAX_DIMENSION / height));
          height = PHOTO_MAX_DIMENSION;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', PHOTO_QUALITY));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// Procesa una lista de archivos elegidos o arrastrados
function handlePhotoFiles(fileList) {
  const files = Array.from(fileList || []);

  files.forEach((file) => {
    if (selectedPhotos.length >= MAX_PHOTOS) {
      safeAlert(currentLang === 'es'
        ? `Puedes subir un máximo de ${MAX_PHOTOS} fotos por comentario.`
        : `You can upload a maximum of ${MAX_PHOTOS} photos per comment.`);
      return;
    }
    if (!file.type.startsWith('image/')) {
      safeAlert(currentLang === 'es'
        ? 'Solo se permiten archivos de imagen (JPG, PNG, etc.)'
        : 'Only image files are allowed (JPG, PNG, etc.)');
      return;
    }
    if (file.size > MAX_PHOTO_SIZE_MB * 1024 * 1024) {
      safeAlert(currentLang === 'es'
        ? `Cada foto debe pesar menos de ${MAX_PHOTO_SIZE_MB}MB.`
        : `Each photo must be under ${MAX_PHOTO_SIZE_MB}MB.`);
      return;
    }

    compressImage(file)
      .then((dataUrl) => {
        selectedPhotos.push(dataUrl);
        renderPhotoPreviews();
      })
      .catch((err) => {
        console.error('Error procesando la imagen:', err);
        safeAlert(currentLang === 'es'
          ? 'No se pudo procesar una de las imágenes.'
          : 'One of the images could not be processed.');
      });
  });
}

// Dibuja las miniaturas de las fotos seleccionadas, con botón de quitar
function renderPhotoPreviews() {
  const grid = document.getElementById('photoPreviewGrid');
  if (!grid) return;

  grid.innerHTML = selectedPhotos.map((src, index) => `
    <div class="photo-preview-item">
      <img src="${src}" alt="preview">
      <button type="button" class="photo-preview-remove" data-index="${index}" aria-label="Quitar foto">&times;</button>
    </div>
  `).join('');

  grid.querySelectorAll('.photo-preview-remove').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-index'), 10);
      selectedPhotos.splice(idx, 1);
      renderPhotoPreviews();
    });
  });
}

// Textos del uploader según idioma actual
function updatePhotoUploadTexts() {
  const label = document.getElementById('photoLabel');
  const text = document.getElementById('photoUploadText');
  const hint = document.getElementById('photoUploadHint');

  if (label) label.textContent = currentLang === 'es' ? 'Fotos (opcional)' : 'Photos (optional)';
  if (text) {
    text.innerHTML = currentLang === 'es'
      ? 'Arrastra tus fotos aquí o <b>elige archivos</b>'
      : 'Drag your photos here or <b>choose files</b>';
  }
  if (hint) {
    hint.textContent = currentLang === 'es'
      ? `Máx. ${MAX_PHOTOS} fotos · JPG o PNG · ${MAX_PHOTO_SIZE_MB}MB c/u`
      : `Max ${MAX_PHOTOS} photos · JPG or PNG · ${MAX_PHOTO_SIZE_MB}MB each`;
  }
}

// Configura el dropzone: click, drag & drop, e input de archivo
function initPhotoUploader() {
  const dropzone = document.getElementById('photoDropzone');
  const fileInput = document.getElementById('commentPhotos');
  if (!dropzone || !fileInput) return;

  dropzone.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    handlePhotoFiles(e.target.files);
    fileInput.value = ''; // permite volver a elegir el mismo archivo si se quitó
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add('drag-over');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove('drag-over');
    });
  });

  dropzone.addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files) {
      handlePhotoFiles(e.dataTransfer.files);
    }
  });

  updatePhotoUploadTexts();
}

// ---- Lightbox para ver las fotos de un comentario en grande ----
function ensureLightbox() {
  let lightbox = document.getElementById('photoLightbox');
  if (lightbox) return lightbox;

  lightbox = document.createElement('div');
  lightbox.id = 'photoLightbox';
  lightbox.className = 'photo-lightbox';
  lightbox.innerHTML = `
    <button type="button" class="photo-lightbox-close" aria-label="Cerrar">&times;</button>
    <img src="" alt="Foto ampliada">
  `;
  document.body.appendChild(lightbox);

  const close = () => lightbox.classList.remove('open');
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('photo-lightbox-close')) {
      close();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  return lightbox;
}

function openLightbox(src) {
  const lightbox = ensureLightbox();
  lightbox.querySelector('img').src = src;
  lightbox.classList.add('open');
}

/* =========================================================================
   RENDER DE COMENTARIOS
   ========================================================================= */

// Crear elemento de comentario (mismo diseño que la versión anterior)
function createCommentElement(comment) {
  const div = document.createElement('div');
  div.className = 'comment-item';

  const rating = comment.rating || 0;
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  const fecha = formatDate(comment.timestamp);

  const photosHTML = (comment.images && comment.images.length)
    ? `<div class="comment-photos">
        ${comment.images.map((src) => `
          <div class="comment-photo">
            <img src="${src}" alt="Foto del cliente" loading="lazy">
          </div>
        `).join('')}
      </div>`
    : '';

  div.innerHTML = `
    <div class="comment-header">
      <div class="comment-info">
        <h4 class="comment-name">${sanitizeHTML(comment.name)}</h4>
        <span class="comment-date">${fecha}</span>
      </div>
      <div class="comment-rating">${stars}</div>
    </div>
    <p class="comment-text">${sanitizeHTML(comment.text).replace(/\n/g, '<br>')}</p>
    ${photosHTML}
  `;

  // Click en una foto abre el lightbox
  div.querySelectorAll('.comment-photo img').forEach((img) => {
    img.addEventListener('click', () => openLightbox(img.src));
  });

  return div;
}

// Mostrar error
function showCommentsError() {
  const commentsList = document.getElementById('commentsList');
  if (commentsList) {
    commentsList.innerHTML = `<p class="error">${ui('commentsError') || 'Error al cargar comentarios'}</p>`;
  }
}

// Pintar la lista de comentarios en pantalla, usando lo último que llegó
// de Firestore (guardado en commentsCache).
function renderStoredComments() {
  const commentsList = document.getElementById('commentsList');
  if (!commentsList) return;

  commentsList.innerHTML = '';

  if (commentsCache.length === 0) {
    commentsList.innerHTML = `<p class="no-comments">${ui('commentsNoComments') || 'Sin comentarios aún'}</p>`;
    return;
  }

  commentsCache.forEach((comment) => {
    commentsList.appendChild(createCommentElement(comment));
  });
}

// Escucha los comentarios en Firestore EN TIEMPO REAL. Cada vez que
// cualquier visitante manda un comentario nuevo, este listener se
// dispara solo (sin recargar la página) y actualiza la lista para
// todos los que estén viendo el sitio en ese momento.
function attachCommentsListener() {
  if (typeof db === 'undefined') {
    console.error('Firebase/Firestore no está inicializado. Revisa que firebase-config.js esté cargado antes de comments.js.');
    showCommentsError();
    return;
  }

  db.collection(COMMENTS_COLLECTION)
    .orderBy('timestamp', 'desc')
    .limit(50)
    .onSnapshot(
      (snapshot) => {
        commentsCache = snapshot.docs.map((doc) => doc.data());
        renderStoredComments();
      },
      (error) => {
        console.error('Error escuchando comentarios de Firestore:', error);
        showCommentsError();
      }
    );
}

// Enviar comentario (se guarda directo en Firestore; el listener de
// arriba se encarga de mostrarlo apenas se confirme el guardado)
function submitComment() {
  const name = document.getElementById('commentName')?.value.trim() || '';
  const email = document.getElementById('commentEmail')?.value.trim() || '';
  const text = document.getElementById('commentText')?.value.trim() || '';
  const rating = parseInt(document.querySelector('input[name="rating"]:checked')?.value || '0');
  const submitBtn = document.getElementById('submitComment');

  if (!name || !email || !text) {
    safeAlert(currentLang === 'es' ? 'Por favor completa todos los campos' : 'Please fill in all fields');
    return;
  }

  if (!isValidEmail(email)) {
    safeAlert(currentLang === 'es' ? 'Por favor ingresa un email válido' : 'Please enter a valid email');
    return;
  }

  if (text.length < 10) {
    safeAlert(currentLang === 'es' ? 'El comentario debe tener al menos 10 caracteres' : 'The comment must be at least 10 characters long');
    return;
  }

  if (typeof db === 'undefined') {
    safeAlert(currentLang === 'es'
      ? 'No se pudo conectar con la base de datos. Intenta de nuevo más tarde.'
      : 'Could not connect to the database. Please try again later.');
    return;
  }

  const originalText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = currentLang === 'es' ? 'Enviando...' : 'Sending...';

  const newComment = {
    name: name,
    email: email.toLowerCase(),
    text: text,
    rating: rating,
    images: selectedPhotos.slice(),
    timestamp: Date.now()
  };

  db.collection(COMMENTS_COLLECTION).add(newComment)
    .then(() => {
      document.getElementById('commentName').value = '';
      document.getElementById('commentEmail').value = '';
      document.getElementById('commentText').value = '';
      document.querySelectorAll('input[name="rating"]').forEach(r => r.checked = false);
      selectedPhotos = [];
      renderPhotoPreviews();

      // No hace falta llamar renderStoredComments() aquí: el listener de
      // Firestore va a recibir este mismo comentario en cuanto se guarde
      // y va a repintar la lista solo (para este visitante y para todos
      // los demás que tengan la página abierta).
      safeAlert(currentLang === 'es' ? '¡Comentario enviado! Gracias 🎉' : 'Comment sent! Thank you 🎉');
    })
    .catch((error) => {
      console.error('Error guardando comentario en Firestore:', error);
      const isTooLarge = error && /longer than|exceeds|too large/i.test(error.message || '');
      safeAlert(isTooLarge
        ? (currentLang === 'es'
            ? 'Las fotos son demasiado pesadas. Intenta con menos fotos.'
            : 'The photos are too large. Try with fewer photos.')
        : (currentLang === 'es'
            ? 'Error al enviar el comentario. Intenta de nuevo.'
            : 'Error sending the comment. Please try again.'));
    })
    .finally(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
    });
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  console.log('Inicializando sistema de comentarios (Firestore)...');

  attachCommentsListener();
  initPhotoUploader();

  // Botón enviar
  const submitBtn = document.getElementById('submitComment');
  if (submitBtn) {
    submitBtn.addEventListener('click', submitComment);
  }

  // Enter+Ctrl en textarea
  const textarea = document.getElementById('commentText');
  if (textarea) {
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.ctrlKey) {
        submitComment();
      }
    });
  }
});

// Para cambiar idioma (vuelve a pintar los comentarios ya cargados y los
// textos del uploader; no hace falta volver a consultar Firestore)
window.loadComments = function () {
  renderStoredComments();
  updatePhotoUploadTexts();
};