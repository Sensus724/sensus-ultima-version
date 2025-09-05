/**
 * Blog - Sensus
 * Maneja la funcionalidad del blog, incluyendo la carga de artículos desde Firebase
 */

document.addEventListener('DOMContentLoaded', function() {
    initBlog();
});

/**
 * Inicializa la funcionalidad del blog
 */
function initBlog() {
    // Inicializar filtros de categorías
    initCategoryFilters();
    
    // Cargar artículos desde Firebase
    loadBlogArticles();
}

/**
 * Inicializa los filtros de categorías
 */
function initCategoryFilters() {
    const categoryButtons = document.querySelectorAll('.blog-category');
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remover clase activa de todos los botones
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            
            // Agregar clase activa al botón clickeado
            this.classList.add('active');
            
            // Filtrar artículos por categoría
            const category = this.textContent.toLowerCase();
            filterArticlesByCategory(category);
        });
    });
}

/**
 * Filtra los artículos por categoría
 * @param {string} category - La categoría seleccionada
 */
function filterArticlesByCategory(category) {
    const articles = document.querySelectorAll('.blog-article-block');
    
    articles.forEach(article => {
        if (category === 'todos') {
            article.style.display = 'block';
            return;
        }
        
        const articleCategories = article.dataset.categories ? article.dataset.categories.split(',') : [];
        
        if (articleCategories.includes(category)) {
            article.style.display = 'block';
        } else {
            article.style.display = 'none';
        }
    });
}

/**
 * Carga los artículos del blog desde Firebase
 */
function loadBlogArticles() {
    // Verificar si Firebase está inicializado
    if (!firebase || !firebase.firestore) {
        console.error('Firebase no está inicializado correctamente');
        loadMockArticles(); // Cargar artículos de muestra si Firebase no está disponible
        return;
    }
    
    const db = firebase.firestore();
    const articlesContainer = document.querySelector('.blog-articles-container');
    
    if (!articlesContainer) {
        console.error('Contenedor de artículos no encontrado');
        return;
    }
    
    // Mostrar indicador de carga
    articlesContainer.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Cargando artículos...</div>';
    
    // Obtener artículos de Firebase
    db.collection('blog_articles')
        .orderBy('date', 'desc')
        .limit(10)
        .get()
        .then((querySnapshot) => {
            if (querySnapshot.empty) {
                // Si no hay artículos, cargar artículos de muestra
                loadMockArticles();
                return;
            }
            
            // Limpiar contenedor
            articlesContainer.innerHTML = '';
            
            // Renderizar artículos
            querySnapshot.forEach((doc) => {
                const articleData = doc.data();
                const articleElement = createArticleElement(doc.id, articleData);
                articlesContainer.appendChild(articleElement);
            });
            
            // Inicializar animaciones
            initScrollAnimations();
        })
        .catch((error) => {
            console.error('Error obteniendo artículos:', error);
            loadMockArticles();
        });
}

/**
 * Crea un elemento de artículo del blog
 * @param {string} id - ID del artículo
 * @param {Object} data - Datos del artículo
 * @returns {HTMLElement} - Elemento del artículo
 */
function createArticleElement(id, data) {
    const article = document.createElement('section');
    article.className = 'blog-article-block animate-on-scroll';
    article.dataset.animation = 'fadeInUp';
    article.dataset.categories = data.categories.join(',');
    
    // Formatear fecha
    const date = data.date.toDate ? data.date.toDate() : new Date(data.date);
    const formattedDate = new Intl.DateTimeFormat('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    }).format(date);
    
    article.innerHTML = `
        <div class="blog-article-header">
            <div class="blog-article-icon"><i class="${data.icon || 'fas fa-newspaper'}"></i></div>
            <h2>${data.title}</h2>
        </div>
        <p>${data.summary}</p>
        <div class="blog-article-meta">
            <span><i class="far fa-calendar-alt"></i> ${formattedDate}</span>
            <span><i class="far fa-user"></i> ${data.author}</span>
            <span><i class="far fa-comment"></i> ${data.comments || 0} comentarios</span>
        </div>
    `;
    
    // Agregar evento para ver artículo completo
    article.addEventListener('click', () => {
        window.location.href = `blog-article.html?id=${id}`;
    });
    
    return article;
}

/**
 * Carga artículos de muestra cuando Firebase no está disponible
 */
function loadMockArticles() {
    const articlesContainer = document.querySelector('.blog-articles-container');
    
    if (!articlesContainer) {
        console.error('Contenedor de artículos no encontrado');
        return;
    }
    
    // Limpiar contenedor
    articlesContainer.innerHTML = '';
    
    // Usar los artículos existentes en el HTML como artículos de muestra
    const existingArticles = document.querySelectorAll('.blog-article-block');
    
    if (existingArticles.length > 0) {
        // Si hay artículos existentes, moverlos al contenedor
        existingArticles.forEach(article => {
            // Clonar el artículo para evitar problemas al moverlo
            const clonedArticle = article.cloneNode(true);
            articlesContainer.appendChild(clonedArticle);
            
            // Asignar categorías aleatorias para demostración
            const categories = ['ansiedad', 'bienestar', 'mindfulness', 'terapia', 'consejos'];
            const randomCategories = categories.sort(() => 0.5 - Math.random()).slice(0, 2);
            clonedArticle.dataset.categories = randomCategories.join(',');
            
            // Ocultar el artículo original
            article.style.display = 'none';
        });
    } else {
        // Si no hay artículos existentes, crear artículos de muestra
        const mockArticles = [
            {
                title: 'Cómo manejar la ansiedad en el día a día',
                summary: 'Un artículo práctico con consejos y ejercicios para afrontar la ansiedad en situaciones cotidianas. Aprende técnicas efectivas que puedes aplicar en cualquier momento.',
                author: 'Equipo Sensus',
                date: '15 Ago 2023',
                comments: 8,
                icon: 'fas fa-star',
                categories: ['ansiedad', 'consejos']
            },
            {
                title: 'Entendiendo los diferentes tipos de ansiedad',
                summary: 'Conoce las diferencias entre los distintos tipos de ansiedad, sus síntomas característicos y cómo identificarlos para buscar el tratamiento adecuado.',
                author: 'Dra. Milena Paul',
                date: '28 Jul 2023',
                comments: 12,
                icon: 'fas fa-brain',
                categories: ['ansiedad', 'terapia']
            },
            {
                title: 'Mindfulness: Una herramienta poderosa contra la ansiedad',
                summary: 'Descubre cómo la práctica regular de mindfulness puede ayudarte a reducir los síntomas de ansiedad y mejorar tu bienestar general. Incluye ejercicios prácticos para principiantes.',
                author: 'Daniel Reina',
                date: '10 Jul 2023',
                comments: 15,
                icon: 'fas fa-heart',
                categories: ['mindfulness', 'bienestar']
            }
        ];
        
        mockArticles.forEach(articleData => {
            const article = document.createElement('section');
            article.className = 'blog-article-block animate-on-scroll';
            article.dataset.animation = 'fadeInUp';
            article.dataset.categories = articleData.categories.join(',');
            
            article.innerHTML = `
                <div class="blog-article-header">
                    <div class="blog-article-icon"><i class="${articleData.icon}"></i></div>
                    <h2>${articleData.title}</h2>
                </div>
                <p>${articleData.summary}</p>
                <div class="blog-article-meta">
                    <span><i class="far fa-calendar-alt"></i> ${articleData.date}</span>
                    <span><i class="far fa-user"></i> ${articleData.author}</span>
                    <span><i class="far fa-comment"></i> ${articleData.comments} comentarios</span>
                </div>
            `;
            
            articlesContainer.appendChild(article);
        });
    }
    
    // Inicializar animaciones
    initScrollAnimations();
}

/**
 * Inicializa las animaciones de scroll
 */
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    
    const checkScroll = function() {
        animatedElements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.2;
            
            if (elementPosition < screenPosition) {
                const animation = element.dataset.animation || 'fadeIn';
                element.classList.add(animation);
            }
        });
    };
    
    // Verificar posición inicial
    setTimeout(checkScroll, 100);
    
    // Verificar al hacer scroll
    window.addEventListener('scroll', checkScroll);
}