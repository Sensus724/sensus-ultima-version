// Funcionalidad de plan personalizado basado en score

// Función para obtener el score guardado en localStorage
function obtenerScore() {
    const score = localStorage.getItem('ansiedad_score');
    return score ? parseInt(score) : null;
}

// Función para generar un plan personalizado basado en el score
function generarPlanPersonalizado(score) {
    let plan = {
        titulo: '',
        descripcion: '',
        actividades: [],
        duracion: '',
        frecuencia: ''
    };

    if (score === null) {
        plan.titulo = 'Plan no disponible';
        plan.descripcion = 'Realiza primero una evaluación para obtener un plan personalizado.';
        return plan;
    }

    if (score < 18) {
        plan.titulo = 'Plan Básico';
        plan.descripcion = 'Tu nivel de ansiedad es bajo. Este plan te ayudará a mantener tu bienestar mental.';
        plan.actividades = [
            '5 minutos de meditación diaria',
            'Ejercicios de respiración profunda',
            'Caminata al aire libre de 15 minutos'
        ];
        plan.duracion = '2 semanas';
        plan.frecuencia = 'Diaria';
    } else if (score >= 18 && score < 25) {
        plan.titulo = 'Plan Intermedio';
        plan.descripcion = 'Tu nivel de ansiedad es moderado. Este plan te ayudará a reducir tus síntomas.';
        plan.actividades = [
            '10 minutos de meditación diaria',
            'Ejercicios de respiración profunda mañana y noche',
            'Caminata al aire libre de 20 minutos',
            'Técnicas de relajación muscular progresiva'
        ];
        plan.duracion = '3 semanas';
        plan.frecuencia = 'Diaria';
    } else {
        plan.titulo = 'Plan Intensivo';
        plan.descripcion = 'Tu nivel de ansiedad es alto. Este plan te ayudará a manejar tus síntomas de manera efectiva.';
        plan.actividades = [
            '15 minutos de meditación diaria',
            'Ejercicios de respiración profunda tres veces al día',
            'Caminata al aire libre de 30 minutos',
            'Técnicas de relajación muscular progresiva',
            'Registro diario de pensamientos',
            'Contacto con profesional de salud mental'
        ];
        plan.duracion = '4 semanas';
        plan.frecuencia = 'Diaria';
    }

    return plan;
}

// Función para mostrar el plan personalizado en la página
function mostrarPlanPersonalizado() {
    const score = obtenerScore();
    const plan = generarPlanPersonalizado(score);
    
    const planContainer = document.getElementById('plan-personalizado');
    if (!planContainer) return;
    
    let html = `
        <div class="plan-header">
            <h3>${plan.titulo}</h3>
            <p>${plan.descripcion}</p>
        </div>
    `;
    
    if (plan.actividades.length > 0) {
        html += `
            <div class="plan-details">
                <div class="plan-info">
                    <span><i class="fas fa-calendar-alt"></i> Duración: ${plan.duracion}</span>
                    <span><i class="fas fa-clock"></i> Frecuencia: ${plan.frecuencia}</span>
                </div>
                <div class="plan-activities">
                    <h4>Actividades recomendadas:</h4>
                    <ul>
        `;
        
        plan.actividades.forEach(actividad => {
            html += `<li><i class="fas fa-check-circle"></i> ${actividad}</li>`;
        });
        
        html += `
                    </ul>
                </div>
            </div>
        `;
    }
    
    planContainer.innerHTML = html;
}

// Inicializar cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    mostrarPlanPersonalizado();
});