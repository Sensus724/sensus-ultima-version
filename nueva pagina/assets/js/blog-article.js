/**
 * Blog Article - Sensus
 * Maneja la visualización de artículos individuales del blog
 */

document.addEventListener('DOMContentLoaded', function() {
    initBlogArticle();
});

/**
 * Inicializa la funcionalidad del artículo del blog
 */
function initBlogArticle() {
    // Obtener el ID del artículo de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');
    
    if (!articleId) {
        showArticleError('No se ha especificado un artículo');
        return;
    }
    
    // Cargar el artículo
    loadArticle(articleId);
}

/**
 * Carga un artículo específico desde Firebase
 * @param {string} articleId - ID del artículo a cargar
 */
function loadArticle(articleId) {
    // Verificar si Firebase está inicializado
    if (!firebase || !firebase.firestore) {
        console.error('Firebase no está inicializado correctamente');
        loadMockArticle(articleId);
        return;
    }
    
    const db = firebase.firestore();
    const articleContainer = document.getElementById('articleContainer');
    
    if (!articleContainer) {
        console.error('Contenedor de artículo no encontrado');
        return;
    }
    
    // Obtener el artículo de Firebase
    db.collection('blog_articles').doc(articleId).get()
        .then((doc) => {
            if (doc.exists) {
                const articleData = doc.data();
                renderArticle(articleData);
                loadRelatedArticles(articleData.categories, articleId);
                updatePageTitle(articleData.title);
            } else {
                showArticleError('El artículo solicitado no existe');
            }
        })
        .catch((error) => {
            console.error('Error obteniendo artículo:', error);
            showArticleError('Error al cargar el artículo');
            loadMockArticle(articleId);
        });
}

/**
 * Renderiza el artículo en la página
 * @param {Object} articleData - Datos del artículo
 */
function renderArticle(articleData) {
    const articleContainer = document.getElementById('articleContainer');
    
    if (!articleContainer) {
        console.error('Contenedor de artículo no encontrado');
        return;
    }
    
    // Formatear fecha
    const date = articleData.date.toDate ? articleData.date.toDate() : new Date(articleData.date);
    const formattedDate = new Intl.DateTimeFormat('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    }).format(date);
    
    // Crear categorías HTML
    const categoriesHTML = articleData.categories.map(category => 
        `<div class="article-category">${category}</div>`
    ).join('');
    
    // Crear HTML del artículo
    articleContainer.innerHTML = `
        <div class="article-header">
            <h1 class="article-title">${articleData.title}</h1>
            <div class="article-meta">
                <span><i class="far fa-calendar-alt"></i> ${formattedDate}</span>
                <span><i class="far fa-user"></i> ${articleData.author}</span>
                <span><i class="far fa-clock"></i> ${articleData.readTime || '5 min lectura'}</span>
            </div>
            <div class="article-categories">
                ${categoriesHTML}
            </div>
        </div>
        
        ${articleData.imageUrl ? `<img src="${articleData.imageUrl}" alt="${articleData.title}" class="article-image">` : ''}
        
        <div class="article-content">
            ${articleData.content}
        </div>
        
        <div class="article-author">
            <img src="${articleData.authorAvatar || '../assets/images/default-avatar.jpg'}" alt="${articleData.author}" class="author-avatar">
            <div class="author-info">
                <h3>${articleData.author}</h3>
                <p>${articleData.authorBio || 'Miembro del equipo de Sensus especializado en salud mental y bienestar emocional.'}</p>
            </div>
        </div>
        
        <div class="article-comments">
            <h2>Comentarios (${articleData.comments ? articleData.comments.length : 0})</h2>
            ${renderComments(articleData.comments)}
            
            <div class="comment-form">
                <h3>Deja tu comentario</h3>
                <textarea id="commentText" placeholder="Escribe tu comentario aquí..."></textarea>
                <button id="submitComment">Publicar Comentario</button>
            </div>
        </div>
    `;
    
    // Configurar evento para enviar comentarios
    const submitButton = document.getElementById('submitComment');
    if (submitButton) {
        submitButton.addEventListener('click', () => {
            const commentText = document.getElementById('commentText').value.trim();
            if (commentText) {
                addComment(commentText);
            }
        });
    }
}

/**
 * Renderiza los comentarios del artículo
 * @param {Array} comments - Lista de comentarios
 * @returns {string} - HTML de los comentarios
 */
function renderComments(comments) {
    if (!comments || comments.length === 0) {
        return '<p>No hay comentarios aún. ¡Sé el primero en comentar!</p>';
    }
    
    return comments.map(comment => {
        // Formatear fecha
        const date = comment.date.toDate ? comment.date.toDate() : new Date(comment.date);
        const formattedDate = new Intl.DateTimeFormat('es-ES', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        }).format(date);
        
        return `
            <div class="comment">
                <div class="comment-header">
                    <div class="comment-author">${comment.author}</div>
                    <div class="comment-date">${formattedDate}</div>
                </div>
                <div class="comment-content">${comment.text}</div>
            </div>
        `;
    }).join('');
}

/**
 * Añade un comentario al artículo
 * @param {string} commentText - Texto del comentario
 */
function addComment(commentText) {
    // Verificar si el usuario está autenticado
    const user = firebase.auth().currentUser;
    
    if (!user) {
        showMessage('Debes iniciar sesión para comentar', 'error');
        return;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');
    
    if (!articleId) {
        showMessage('Error al identificar el artículo', 'error');
        return;
    }
    
    // Crear objeto de comentario
    const comment = {
        author: user.displayName || 'Usuario',
        authorId: user.uid,
        text: commentText,
        date: new Date()
    };
    
    // Añadir comentario a Firebase
    const db = firebase.firestore();
    
    db.collection('blog_articles').doc(articleId).update({
        comments: firebase.firestore.FieldValue.arrayUnion(comment)
    })
    .then(() => {
        showMessage('Comentario publicado correctamente', 'success');
        document.getElementById('commentText').value = '';
        
        // Recargar comentarios
        db.collection('blog_articles').doc(articleId).get()
            .then((doc) => {
                if (doc.exists) {
                    const articleData = doc.data();
                    const commentsContainer = document.querySelector('.article-comments');
                    if (commentsContainer) {
                        commentsContainer.innerHTML = `
                            <h2>Comentarios (${articleData.comments ? articleData.comments.length : 0})</h2>
                            ${renderComments(articleData.comments)}
                            
                            <div class="comment-form">
                                <h3>Deja tu comentario</h3>
                                <textarea id="commentText" placeholder="Escribe tu comentario aquí..."></textarea>
                                <button id="submitComment">Publicar Comentario</button>
                            </div>
                        `;
                        
                        // Reconfigurar evento para enviar comentarios
                        const submitButton = document.getElementById('submitComment');
                        if (submitButton) {
                            submitButton.addEventListener('click', () => {
                                const commentText = document.getElementById('commentText').value.trim();
                                if (commentText) {
                                    addComment(commentText);
                                }
                            });
                        }
                    }
                }
            })
            .catch((error) => {
                console.error('Error recargando comentarios:', error);
            });
    })
    .catch((error) => {
        console.error('Error publicando comentario:', error);
        showMessage('Error al publicar el comentario', 'error');
    });
}

/**
 * Carga artículos relacionados
 * @param {Array} categories - Categorías del artículo actual
 * @param {string} currentArticleId - ID del artículo actual
 */
function loadRelatedArticles(categories, currentArticleId) {
    // Verificar si Firebase está inicializado
    if (!firebase || !firebase.firestore) {
        console.error('Firebase no está inicializado correctamente');
        loadMockRelatedArticles();
        return;
    }
    
    const db = firebase.firestore();
    const relatedContainer = document.getElementById('relatedArticlesContainer');
    
    if (!relatedContainer) {
        console.error('Contenedor de artículos relacionados no encontrado');
        return;
    }
    
    // Obtener artículos relacionados de Firebase
    db.collection('blog_articles')
        .where('categories', 'array-contains-any', categories)
        .limit(3)
        .get()
        .then((querySnapshot) => {
            if (querySnapshot.empty) {
                loadMockRelatedArticles();
                return;
            }
            
            // Filtrar el artículo actual
            const relatedArticles = querySnapshot.docs
                .filter(doc => doc.id !== currentArticleId)
                .map(doc => {
                    return {
                        id: doc.id,
                        ...doc.data()
                    };
                });
            
            if (relatedArticles.length === 0) {
                // Si no hay artículos relacionados después de filtrar, cargar artículos aleatorios
                db.collection('blog_articles')
                    .where('__name__', '!=', currentArticleId)
                    .limit(3)
                    .get()
                    .then((randomSnapshot) => {
                        if (randomSnapshot.empty) {
                            loadMockRelatedArticles();
                            return;
                        }
                        
                        const randomArticles = randomSnapshot.docs.map(doc => {
                            return {
                                id: doc.id,
                                ...doc.data()
                            };
                        });
                        
                        renderRelatedArticles(randomArticles);
                    })
                    .catch((error) => {
                        console.error('Error obteniendo artículos aleatorios:', error);
                        loadMockRelatedArticles();
                    });
            } else {
                renderRelatedArticles(relatedArticles);
            }
        })
        .catch((error) => {
            console.error('Error obteniendo artículos relacionados:', error);
            loadMockRelatedArticles();
        });
}

/**
 * Renderiza los artículos relacionados
 * @param {Array} articles - Lista de artículos relacionados
 */
function renderRelatedArticles(articles) {
    const relatedContainer = document.getElementById('relatedArticlesContainer');
    
    if (!relatedContainer) {
        console.error('Contenedor de artículos relacionados no encontrado');
        return;
    }
    
    if (!articles || articles.length === 0) {
        relatedContainer.innerHTML = '<p>No hay artículos relacionados disponibles.</p>';
        return;
    }
    
    relatedContainer.innerHTML = articles.map(article => {
        // Formatear fecha
        const date = article.date.toDate ? article.date.toDate() : new Date(article.date);
        const formattedDate = new Intl.DateTimeFormat('es-ES', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        }).format(date);
        
        return `
            <div class="related-article" onclick="window.location.href='blog-article.html?id=${article.id}'">
                <img src="${article.imageUrl || '../assets/images/blog-default.jpg'}" alt="${article.title}" class="related-article-image">
                <div class="related-article-content">
                    <h3 class="related-article-title">${article.title}</h3>
                    <p class="related-article-excerpt">${article.summary}</p>
                    <div class="related-article-meta">
                        <span>${formattedDate}</span>
                        <span>${article.author}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Carga un artículo de muestra cuando Firebase no está disponible
 * @param {string} articleId - ID del artículo
 */
function loadMockArticle(articleId) {
    const mockArticle = {
        title: 'Cómo manejar la ansiedad en el día a día',
        author: 'Equipo Sensus',
        date: new Date('2023-08-15'),
        readTime: '5 min lectura',
        categories: ['ansiedad', 'consejos'],
        imageUrl: '../assets/images/blog-default.jpg',
        content: `
            <p>La ansiedad es una respuesta natural del cuerpo ante situaciones de estrés o peligro. Sin embargo, cuando esta respuesta se vuelve desproporcionada o persistente, puede convertirse en un trastorno que afecta significativamente nuestra calidad de vida.</p>
            
            <h2>¿Qué es la ansiedad?</h2>
            <p>La ansiedad es un mecanismo de alerta del organismo que se activa cuando percibimos una amenaza. Esta respuesta es adaptativa y nos prepara para enfrentar situaciones difíciles. No obstante, cuando la ansiedad se vuelve excesiva o se mantiene en el tiempo sin una causa clara, puede interferir en nuestras actividades diarias.</p>
            
            <h2>Síntomas comunes de la ansiedad</h2>
            <p>Los síntomas de la ansiedad pueden variar de una persona a otra, pero algunos de los más comunes incluyen:</p>
            <ul>
                <li>Preocupación excesiva</li>
                <li>Inquietud o sensación de estar "al límite"</li>
                <li>Fatiga</li>
                <li>Dificultad para concentrarse</li>
                <li>Irritabilidad</li>
                <li>Tensión muscular</li>
                <li>Problemas para dormir</li>
                <li>Síntomas físicos como palpitaciones, sudoración o mareos</li>
            </ul>
            
            <h2>Estrategias para manejar la ansiedad en el día a día</h2>
            
            <h3>1. Técnicas de respiración</h3>
            <p>La respiración profunda es una de las herramientas más efectivas para reducir la ansiedad en el momento. Intenta este ejercicio simple:</p>
            <ul>
                <li>Inhala lentamente por la nariz contando hasta 4</li>
                <li>Mantén la respiración contando hasta 2</li>
                <li>Exhala lentamente por la boca contando hasta 6</li>
                <li>Repite este ciclo durante 2-3 minutos</li>
            </ul>
            
            <h3>2. Mindfulness y meditación</h3>
            <p>Practicar mindfulness nos ayuda a centrarnos en el momento presente, reduciendo las preocupaciones sobre el futuro que suelen alimentar la ansiedad. Dedica unos minutos cada día a meditar o simplemente a observar tus pensamientos sin juzgarlos.</p>
            
            <h3>3. Actividad física regular</h3>
            <p>El ejercicio libera endorfinas, que son neurotransmisores que mejoran el estado de ánimo. Además, la actividad física ayuda a reducir la tensión muscular asociada con la ansiedad. Intenta incorporar al menos 30 minutos de ejercicio moderado en tu rutina diaria.</p>
            
            <h3>4. Alimentación equilibrada</h3>
            <p>Lo que comemos puede afectar nuestro estado de ánimo. Evita el exceso de cafeína, alcohol y azúcares refinados, que pueden exacerbar los síntomas de ansiedad. Opta por una dieta rica en frutas, verduras, proteínas magras y grasas saludables.</p>
            
            <h3>5. Establecer rutinas y límites</h3>
            <p>Mantener horarios regulares para dormir, comer y realizar actividades puede proporcionar una sensación de estabilidad que reduce la ansiedad. También es importante aprender a decir "no" y establecer límites saludables en tus relaciones personales y laborales.</p>
            
            <h3>6. Buscar apoyo social</h3>
            <p>Compartir tus preocupaciones con amigos, familiares o grupos de apoyo puede aliviar la carga emocional. No tengas miedo de pedir ayuda cuando la necesites.</p>
            
            <h3>7. Terapia profesional</h3>
            <p>Si la ansiedad interfiere significativamente en tu vida diaria, considera buscar ayuda profesional. La terapia cognitivo-conductual (TCC) ha demostrado ser especialmente efectiva para tratar los trastornos de ansiedad.</p>
            
            <blockquote>"La ansiedad no es algo que debamos eliminar por completo de nuestras vidas, sino aprender a manejarla de forma que no nos impida vivir plenamente." - Dr. David Burns</blockquote>
            
            <h2>Conclusión</h2>
            <p>Manejar la ansiedad es un proceso continuo que requiere paciencia y práctica. Implementar estas estrategias en tu día a día puede ayudarte a reducir los síntomas y mejorar tu calidad de vida. Recuerda que cada persona es única, por lo que es importante encontrar las técnicas que mejor funcionen para ti.</p>
            
            <p>Si sientes que la ansiedad está afectando significativamente tu bienestar, no dudes en buscar ayuda profesional. En Sensus estamos aquí para apoyarte en tu camino hacia el bienestar emocional.</p>
        `,
        authorBio: 'El Equipo Sensus está formado por profesionales de la salud mental dedicados a proporcionar recursos e información de calidad para el bienestar emocional.',
        comments: [
            {
                author: 'María López',
                date: new Date('2023-08-20'),
                text: 'Excelente artículo. Las técnicas de respiración me han ayudado mucho a controlar mi ansiedad en momentos difíciles.'
            },
            {
                author: 'Carlos Rodríguez',
                date: new Date('2023-08-22'),
                text: 'Gracias por compartir esta información tan valiosa. Me gustaría saber más sobre cómo la alimentación puede influir en la ansiedad.'
            }
        ]
    };
    
    renderArticle(mockArticle);
    loadMockRelatedArticles();
    updatePageTitle(mockArticle.title);
}

/**
 * Carga artículos relacionados de muestra
 */
function loadMockRelatedArticles() {
    const mockRelatedArticles = [
        {
            id: 'article1',
            title: 'Entendiendo los diferentes tipos de ansiedad',
            summary: 'Conoce las diferencias entre los distintos tipos de ansiedad, sus síntomas característicos y cómo identificarlos para buscar el tratamiento adecuado.',
            author: 'Dra. Milena Paul',
            date: new Date('2023-07-28'),
            imageUrl: '../assets/images/blog-default.jpg'
        },
        {
            id: 'article2',
            title: 'Mindfulness: Una herramienta poderosa contra la ansiedad',
            summary: 'Descubre cómo la práctica regular de mindfulness puede ayudarte a reducir los síntomas de ansiedad y mejorar tu bienestar general.',
            author: 'Daniel Reina',
            date: new Date('2023-07-10'),
            imageUrl: '../assets/images/blog-default.jpg'
        },
        {
            id: 'article3',
            title: 'El impacto de la ansiedad en las relaciones personales',
            summary: 'Aprende cómo la ansiedad puede afectar tus relaciones y qué estrategias pueden ayudarte a mantener conexiones saludables.',
            author: 'Laura Martínez',
            date: new Date('2023-06-15'),
            imageUrl: '../assets/images/blog-default.jpg'
        }
    ];
    
    renderRelatedArticles(mockRelatedArticles);
}

/**
 * Muestra un mensaje de error en el contenedor del artículo
 * @param {string} message - Mensaje de error
 */
function showArticleError(message) {
    const articleContainer = document.getElementById('articleContainer');
    
    if (!articleContainer) {
        console.error('Contenedor de artículo no encontrado');
        return;
    }
    
    articleContainer.innerHTML = `
        <div class="error-container">
            <i class="fas fa-exclamation-circle"></i>
            <h2>Error</h2>
            <p>${message}</p>
            <a href="blog.html" class="btn-primary">Volver al Blog</a>
        </div>
    `;
}

/**
 * Actualiza el título de la página con el título del artículo
 * @param {string} articleTitle - Título del artículo
 */
function updatePageTitle(articleTitle) {
    document.title = `${articleTitle} - Sensus`;
}

/**
 * Muestra un mensaje al usuario
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo de mensaje (success, error, info)
 */
function showMessage(message, type = 'info') {
    // Verificar si ya existe un contenedor de mensajes
    let messageContainer = document.querySelector('.message-container');
    
    if (!messageContainer) {
        // Crear contenedor de mensajes si no existe
        messageContainer = document.createElement('div');
        messageContainer.className = 'message-container';
        document.body.appendChild(messageContainer);
    }
    
    // Crear elemento de mensaje
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type}`;
    messageElement.innerHTML = `
        <div class="message-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="message-close"><i class="fas fa-times"></i></button>
    `;
    
    // Añadir mensaje al contenedor
    messageContainer.appendChild(messageElement);
    
    // Configurar evento para cerrar mensaje
    const closeButton = messageElement.querySelector('.message-close');
    if (closeButton) {
        closeButton.addEventListener('click', () => {
            messageElement.classList.add('message-hiding');
            setTimeout(() => {
                messageElement.remove();
                
                // Eliminar contenedor si no hay más mensajes
                if (messageContainer.children.length === 0) {
                    messageContainer.remove();
                }
            }, 300);
        });
    }
    
    // Auto-eliminar mensaje después de 5 segundos
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.classList.add('message-hiding');
            setTimeout(() => {
                messageElement.remove();
                
                // Eliminar contenedor si no hay más mensajes
                if (messageContainer.children.length === 0) {
                    messageContainer.remove();
                }
            }, 300);
        }
    }, 5000);
}