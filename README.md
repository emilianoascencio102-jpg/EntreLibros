# EntreLibros

Prototipo académico de una comunidad de lectores desarrollado con HTML, CSS, JavaScript y Bootstrap 5. Integra Google Books API para buscar libros reales por título o autor.

## Archivos
- `index.html`: estructura de las seis pantallas.
- `styles.css`: estilos y diseño responsivo.
- `app.js`: navegación, biblioteca, grupos, chat, reseñas y consulta a Google Books API.
- `config.js`: configuración de la URL del servicio externo (reservado para futuras ampliaciones).

## Ejecutar localmente
Abre la carpeta en Visual Studio Code y ejecuta `index.html` con Live Server. También puedes abrir el archivo en un navegador con conexión a internet. Bootstrap y Google Books API se cargan desde sus servicios públicos.

## Publicar en GitHub Pages
1. Crea un repositorio público llamado `EntreLibros`.
2. Sube `index.html`, `styles.css`, `app.js`, `config.js` y este README a la raíz del repositorio.
3. En GitHub entra a **Settings > Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Elige la rama `main` y la carpeta `/ (root)`, guarda y espera a que GitHub publique el sitio.

## API utilizada
Google Books API: https://developers.google.com/books/docs/v1/using

La búsqueda básica de volúmenes no requiere API key. Para proyectos con mayor volumen de solicitudes, revisa los límites y condiciones de Google.

## Alcance de esta versión
La búsqueda de libros consulta datos reales de Google Books. La biblioteca, el registro, los grupos, el chat y las reseñas funcionan como demostración en el navegador; todavía no guardan datos en un servidor ni comparten información entre usuarios.
