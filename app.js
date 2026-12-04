// Navegación entre las seis pantallas
  function showPage(pageId) {
    document.querySelectorAll('.page-section').forEach(section => section.classList.toggle('active', section.id === pageId));
    document.querySelectorAll('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === pageId));
    const nav = document.getElementById('mainNav');
    if (nav.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(nav).hide();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('[data-page]').forEach(control => {
    control.addEventListener('click', event => {
      event.preventDefault();
      showPage(control.dataset.page);
    });
  });

  // Inicialización de los componentes Bootstrap: Popovers y Tooltips
  document.querySelectorAll('[data-bs-toggle="popover"]').forEach(element => new bootstrap.Popover(element));
  function activateTooltips() {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(element => bootstrap.Tooltip.getOrCreateInstance(element));
  }
  activateTooltips();

  // Toast reutilizable para mostrar confirmaciones
  const toast = bootstrap.Toast.getOrCreateInstance(document.getElementById('appToast'), { delay: 3000 });
  function showToast(message) {
    document.getElementById('toastMessage').textContent = message;
    toast.show();
  }

  // Biblioteca local de demostración
  const books = {};
  const labels = { want: 'Quiero leer', reading: 'Leyendo', read: 'Leídos' };
  function renderLibrary() {
    ['want', 'reading', 'read'].forEach(status => {
      const items = Object.entries(books).filter(([, book]) => book.status === status);
      document.getElementById('count-' + status).textContent = items.length;
      const list = document.getElementById('list-' + status);
      list.innerHTML = items.length ? items.map(([name]) => `<div class="py-2 border-bottom">${escapeHTML(name)}</div>`).join('') : 'Todavía no agregas libros.';
    });
    const select = document.getElementById('statusBook');
    const current = select.value;
    select.innerHTML = '<option value="">Selecciona un libro</option>' + Object.keys(books).map(name => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join('');
    if (books[current]) select.value = current;
    document.getElementById('favoriteBooks').textContent = Object.keys(books).join(', ') || 'Agrega libros a tu biblioteca para comenzar tu colección.';
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
  document.getElementById('changeStatus').addEventListener('click', () => {
    const name = document.getElementById('statusBook').value;
    const status = document.getElementById('bookStatus').value;
    if (!name || !books[name]) return showToast('Primero selecciona un libro de tu biblioteca.');
    books[name].status = status;
    renderLibrary();
    showToast('El estado de "' + name + '" cambió a "' + labels[status] + '".');
  });

  // Búsqueda real de libros mediante Google Books API (no requiere API key para esta consulta básica)
  const booksContainer = document.getElementById('homeBooks');
  const searchStatus = document.getElementById('searchStatus');
  const recommendationsHTML = booksContainer.innerHTML;

  function renderGoogleBooks(items) {
    if (!items.length) {
      booksContainer.innerHTML = '';
      searchStatus.textContent = 'No encontramos libros con esa búsqueda. Prueba con otro título o autor.';
      return;
    }

    booksContainer.innerHTML = items.map(item => {
      const info = item.volumeInfo || {};
      const title = info.title || 'Libro sin título';
      const authors = (info.authors || ['Autor no disponible']).join(', ');
      const thumbnail = info.imageLinks?.thumbnail
        ? info.imageLinks.thumbnail.replace('http://', 'https://')
        : '';
      const safeTitle = escapeHTML(title);
      const safeAuthors = escapeHTML(authors);
      const cover = thumbnail
        ? `<img src="${escapeHTML(thumbnail)}" alt="Portada de ${safeTitle}" class="api-book-cover">`
        : `<div class="book-cover cover-two api-cover-placeholder">${safeTitle}</div>`;

      return `<div class="col-6 col-md-4 col-lg-2">
        <div class="book-card p-2">
          ${cover}
          <div class="p-2">
            <strong class="small d-block">${safeTitle}</strong>
            <small class="text-secondary">${safeAuthors}</small>
            <button class="btn btn-sm btn-outline-primary w-100 mt-2 save-book" data-book="${safeTitle}">Guardar</button>
            ${info.infoLink ? `<a class="small d-block mt-2" href="${escapeHTML(info.infoLink)}" target="_blank" rel="noopener noreferrer">Ver detalles</a>` : ''}
          </div>
        </div>
      </div>`;
    }).join('');
    searchStatus.textContent = `Se encontraron ${items.length} resultados en Google Books.`;
  }

  async function searchBooks() {
    const query = document.getElementById('bookSearch').value.trim();
    if (!query) {
      booksContainer.innerHTML = recommendationsHTML;
      searchStatus.textContent = 'Explora las recomendaciones o busca un libro con Google Books.';
      return;
    }

    searchStatus.textContent = 'Buscando libros...';
    document.getElementById('searchButton').disabled = true;
    try {
      const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=12&printType=books&langRestrict=es`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('No se pudo consultar Google Books.');
      const data = await response.json();
      renderGoogleBooks(data.items || []);
    } catch (error) {
      searchStatus.textContent = 'No se pudo conectar con Google Books. Revisa tu conexión e inténtalo de nuevo.';
      console.error(error);
    } finally {
      document.getElementById('searchButton').disabled = false;
    }
  }

  document.getElementById('searchButton').addEventListener('click', searchBooks);
  document.getElementById('bookSearch').addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      searchBooks();
    }
  });

  // Guardar libros: funciona tanto con recomendaciones como con resultados de Google Books.
  booksContainer.addEventListener('click', event => {
    const button = event.target.closest('.save-book');
    if (!button) return;
    const name = button.dataset.book;
    if (!books[name]) books[name] = { status: 'want' };
    renderLibrary();
    showToast('"' + name + '" se agregó a tu biblioteca.');
  });

  // Unirse a un grupo
  document.querySelectorAll('.join-group').forEach(button => button.addEventListener('click', () => {
    showToast('¡Te uniste al grupo "' + button.dataset.group + '"!');
  }));

  // Chat de demostración
  document.getElementById('chatForm').addEventListener('submit', event => {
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
    document.getElementById('chatWindow').appendChild(bubble);
    input.value = '';
    document.getElementById('chatWindow').scrollTop = document.getElementById('chatWindow').scrollHeight;
  });

  // Publicar reseñas y confirmar con un Toast
  document.getElementById('reviewForm').addEventListener('submit', event => {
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

  // Formularios de acceso y registro: solo simulan la interacción
  document.getElementById('loginForm').addEventListener('submit', event => {
    event.preventDefault();
    showToast('Inicio de sesión de demostración.');
    showPage('inicio');
  });
  document.getElementById('registerForm').addEventListener('submit', event => {
    event.preventDefault();
    const name = document.getElementById('newName').value.trim();
    if (name) document.getElementById('profileName').textContent = name;
    bootstrap.Modal.getOrCreateInstance(document.getElementById('registerModal')).hide();
    event.target.reset();
    showToast('Registro de demostración completado.');
    showPage('perfil');
  });
