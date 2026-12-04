// ENTRELIBROS - JavaScript con Open Library API
// No requiere API Key. Open Library se utiliza para buscar libros y sus portadas.

// Navegación entre las seis pantallas
function showPage(pageId) {
  document.querySelectorAll('.page-section').forEach(section => {
    section.classList.toggle('active', section.id === pageId);
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.page === pageId);
  });
  const nav = document.getElementById('mainNav');
  if (nav && nav.classList.contains('show')) {
    bootstrap.Collapse.getOrCreateInstance(nav).hide();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-page]').forEach(control => {
  control.addEventListener('click', event => {
    event.preventDefault();
    showPage(control.dataset.page);
  });
});

// Popovers y Tooltips de Bootstrap
document.querySelectorAll('[data-bs-toggle="popover"]').forEach(element => new bootstrap.Popover(element));
document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(element => bootstrap.Tooltip.getOrCreateInstance(element));

// Toast para confirmaciones
const toastElement = document.getElementById('appToast');
const toast = toastElement ? bootstrap.Toast.getOrCreateInstance(toastElement, { delay: 3000 }) : null;

function showToast(message) {
  const messageElement = document.getElementById('toastMessage');
  if (messageElement) messageElement.textContent = message;
  if (toast) toast.show();
}

// Evita interpretar datos externos como HTML
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));
}

// Biblioteca personal de demostración
const books = {};
const labels = { want: 'Quiero leer', reading: 'Leyendo', read: 'Leídos' };

function renderLibrary() {
  ['want', 'reading', 'read'].forEach(status => {
    const items = Object.entries(books).filter(([, book]) => book.status === status);
    const count = document.getElementById('count-' + status);
    const list = document.getElementById('list-' + status);
    if (count) count.textContent = items.length;
    if (list) {
      list.innerHTML = items.length
        ? items.map(([name]) => `<div class="py-2 border-bottom">${escapeHTML(name)}</div>`).join('')
        : 'Todavía no agregas libros.';
    }
  });

  const select = document.getElementById('statusBook');
  if (select) {
    const current = select.value;
    select.innerHTML = '<option value="">Selecciona un libro</option>' +
      Object.keys(books).map(name => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join('');
    if (books[current]) select.value = current;
  }

  const favorites = document.getElementById('favoriteBooks');
  if (favorites) {
    favorites.textContent = Object.keys(books).join(', ') ||
      'Agrega libros a tu biblioteca para comenzar tu colección.';
  }
}

const changeStatusButton = document.getElementById('changeStatus');
if (changeStatusButton) {
  changeStatusButton.addEventListener('click', () => {
    const name = document.getElementById('statusBook').value;
    const status = document.getElementById('bookStatus').value;
    if (!name || !books[name]) {
      showToast('Primero selecciona un libro de tu biblioteca.');
      return;
    }
    books[name].status = status;
    renderLibrary();
    showToast(`El estado de "${name}" cambió a "${labels[status]}".`);
  });
}

// Open Library API: búsqueda pública, sin API Key
const booksContainer = document.getElementById('homeBooks');
const searchStatus = document.getElementById('searchStatus');
const searchInput = document.getElementById('bookSearch');
const searchButton = document.getElementById('searchButton');
const recommendationsHTML = booksContainer ? booksContainer.innerHTML : '';

function renderOpenLibraryBooks(items) {
  if (!booksContainer || !searchStatus) return;
  if (!items.length) {
    booksContainer.innerHTML = '';
    searchStatus.textContent = 'No encontramos libros con esa búsqueda. Prueba con otro título o autor.';
    return;
  }

  booksContainer.innerHTML = items.map(book => {
    const title = book.title || 'Libro sin título';
    const authors = Array.isArray(book.author_name) && book.author_name.length
      ? book.author_name.slice(0, 3).join(', ')
      : 'Autor no disponible';
    const year = book.first_publish_year ? ` · ${book.first_publish_year}` : '';
    const cover = book.cover_i
      ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
      : '';
    const coverHTML = cover
      ? `<img src="${cover}" alt="Portada de ${escapeHTML(title)}" class="api-book-cover" loading="lazy">`
      : `<div class="book-cover cover-two api-cover-placeholder">${escapeHTML(title)}</div>`;

    return `<div class="col-6 col-md-4 col-lg-2 book-item">
      <div class="book-card p-2">
        ${coverHTML}
        <div class="p-2">
          <strong class="small d-block">${escapeHTML(title)}</strong>
          <small class="text-secondary">${escapeHTML(authors + year)}</small>
          <button class="btn btn-sm btn-outline-primary w-100 mt-2 save-book"
            type="button" data-book="${escapeHTML(title)}">Guardar</button>
          ${book.key ? `<a class="small d-block mt-2" href="https://openlibrary.org${escapeHTML(book.key)}"
            target="_blank" rel="noopener noreferrer">Ver detalles</a>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');

  searchStatus.textContent = `Se encontraron ${items.length} resultados en Open Library.`;
}

async function searchBooks() {
  if (!searchInput || !booksContainer || !searchStatus || !searchButton) return;
  const query = searchInput.value.trim();

  if (!query) {
    booksContainer.innerHTML = recommendationsHTML;
    searchStatus.textContent = 'Explora las recomendaciones o busca un libro con Open Library.';
    return;
  }

  searchStatus.textContent = 'Buscando libros en Open Library...';
  searchButton.disabled = true;

  try {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=12&fields=key,title,author_name,first_publish_year,cover_i`;
    const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!response.ok) throw new Error(`Open Library respondió con el código ${response.status}.`);
    const data = await response.json();
    renderOpenLibraryBooks(data.docs || []);
  } catch (error) {
    console.error('Error al consultar Open Library:', error);
    searchStatus.textContent = 'No se pudo conectar con Open Library. Revisa tu conexión e inténtalo de nuevo.';
  } finally {
    searchButton.disabled = false;
  }
}

if (searchButton) searchButton.addEventListener('click', searchBooks);
if (searchInput) {
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      searchBooks();
    }
  });
}

// Guardar libros, tanto recomendaciones como resultados de la API
if (booksContainer) {
  booksContainer.addEventListener('click', event => {
    const button = event.target.closest('.save-book');
    if (!button) return;
    const name = button.dataset.book;
    if (!books[name]) books[name] = { status: 'want' };
    renderLibrary();
    showToast(`"${name}" se agregó a tu biblioteca.`);
  });
}

// Unirse a grupos (demostración local)
document.querySelectorAll('.join-group').forEach(button => {
  button.addEventListener('click', () => showToast(`¡Te uniste al grupo "${button.dataset.group}"!`));
});

// Chat (demostración local)
const chatForm = document.getElementById('chatForm');
if (chatForm) {
  chatForm.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.getElementById('chatMessage');
    const message = input.value.trim();
    if (!message) return;
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble mine';
    const author = document.createElement('strong');
    author.className = 'small d-block';
    author.textContent = 'Tú';
    bubble.append(author, document.createTextNode(message));
    const chatWindow = document.getElementById('chatWindow');
    chatWindow.appendChild(bubble);
    input.value = '';
    chatWindow.scrollTop = chatWindow.scrollHeight;
  });
}

// Publicar reseñas (demostración local)
const reviewForm = document.getElementById('reviewForm');
if (reviewForm) {
  reviewForm.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.getElementById('reviewText');
    const review = input.value.trim();
    if (!review) return;
    const list = document.getElementById('reviewsList');
    if (list.textContent.includes('Todavía no has publicado')) list.innerHTML = '';
    const entry = document.createElement('p');
    entry.className = 'p-3 mb-2 rounded-3';
    entry.style.background = '#f7edf0';
    entry.textContent = review;
    list.prepend(entry);
    input.value = '';
    showToast('Tu reseña se publicó correctamente.');
  });
}

// Inicio de sesión y registro (demostración local)
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', event => {
    event.preventDefault();
    showToast('Inicio de sesión de demostración.');
    showPage('inicio');
  });
}

const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', event => {
    event.preventDefault();
    const name = document.getElementById('newName').value.trim();
    if (name) document.getElementById('profileName').textContent = name;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('registerModal')).hide();
    event.target.reset();
    showToast('Registro de demostración completado.');
    showPage('perfil');
  });
}
