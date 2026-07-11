// --- 1. Actualización automática del año ---
document.getElementById('year').textContent = new Date().getFullYear();

// --- 2. Iluminación automática del navbar ---
const navLinks = Array.from(document.querySelectorAll('.navbar .nav-link'));
let activeNavIndex = 0;
let navCycleTimer = null;
let hoverPauseTimer = null;
let isNavPaused = false;
const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

function clearNavHighlight() {
    navLinks.forEach(link => link.classList.remove('is-illuminated'));
}

function highlightNavLink(index) {
    clearNavHighlight();
    if (!navLinks[index]) return;
    navLinks[index].classList.add('is-illuminated');
}

function pauseNavAnimation() {
    isNavPaused = true;
    if (navCycleTimer) {
        clearInterval(navCycleTimer);
        navCycleTimer = null;
    }
    if (hoverPauseTimer) {
        clearTimeout(hoverPauseTimer);
        hoverPauseTimer = null;
    }
}

function restartNavCycleFromStart(delay = 6000) {
    if (navCycleTimer) {
        clearInterval(navCycleTimer);
        navCycleTimer = null;
    }

    if (hoverPauseTimer) {
        clearTimeout(hoverPauseTimer);
    }

    activeNavIndex = 0;
    clearNavHighlight();
    highlightNavLink(activeNavIndex);

    hoverPauseTimer = window.setTimeout(() => {
        isNavPaused = false;
        navCycleTimer = setInterval(() => {
            activeNavIndex = (activeNavIndex + 1) % navLinks.length;
            highlightNavLink(activeNavIndex);
        }, 2000);
    }, delay);
}

if (navLinks.length) {
    highlightNavLink(activeNavIndex);
    restartNavCycleFromStart(0);

    navLinks.forEach((link, index) => {
        link.addEventListener('mouseenter', () => {
            pauseNavAnimation();
            activeNavIndex = index;
            highlightNavLink(activeNavIndex);
        });

        link.addEventListener('mouseleave', () => {
            restartNavCycleFromStart(6000);
        });

        link.addEventListener('pointerdown', () => {
            pauseNavAnimation();
            activeNavIndex = index;
            highlightNavLink(activeNavIndex);
        });

        link.addEventListener('focus', () => {
            pauseNavAnimation();
            activeNavIndex = index;
            highlightNavLink(activeNavIndex);
        });

        link.addEventListener('blur', () => {
            restartNavCycleFromStart(6000);
        });

        link.addEventListener('click', (event) => {
            event.preventDefault();

            activeNavIndex = index;
            clearNavHighlight();
            pauseNavAnimation();

            const navbarCollapse = document.getElementById('navbarNav');
            const navbarToggler = document.querySelector('.navbar-toggler');

            if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse) || new bootstrap.Collapse(navbarCollapse, { toggle: false });
                bsCollapse.hide();
            }

            if (navbarToggler) {
                navbarToggler.setAttribute('aria-expanded', 'false');
            }

            const targetId = link.getAttribute('href');
            if (targetId && targetId.startsWith('#')) {
                const targetSection = document.querySelector(targetId);
                if (targetSection) {
                    targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }

            window.setTimeout(() => {
                highlightNavLink(activeNavIndex);
                restartNavCycleFromStart(6000);
            }, 200);
        });

        if (!supportsHover) {
            link.addEventListener('touchstart', () => {
                pauseNavAnimation();
                activeNavIndex = index;
                highlightNavLink(activeNavIndex);
            }, { passive: true });

            link.addEventListener('touchend', () => {
                restartNavCycleFromStart(6000);
            }, { passive: true });
        }
    });
}

// --- 3. Animación del Background (Canvas) - Fusión Impresionismo (bordes suaves) + EDM (partículas/luz) ---
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

// Clase para las partículas de "Luz Líquida"
class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5; // Velocidad lenta (Impresionismo)
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 80 + 40; // Tamaño grande para manchas de color
        
        // Paleta de colores EDM
        const colors = ['rgba(0, 243, 255, 0.15)', 'rgba(188, 19, 254, 0.15)', 'rgba(255, 0, 255, 0.1)', 'rgba(15, 12, 41, 0.4)'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        // Pulso
        this.angle = Math.random() * Math.PI * 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.angle += 0.01;

        // Rebotar suavemente en los bordes
        if (this.x < -100 || this.x > width + 100) this.vx *= -1;
        if (this.y < -100 || this.y > height + 100) this.vy *= -1;

        // Efecto de "latido" al ritmo (EDM)
        this.currentRadius = this.radius + Math.sin(this.angle) * 10;
    }

    draw() {
        ctx.beginPath();
        // Crear gradiente radial para efecto de luz difusa (Impresionista)
        let gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.currentRadius);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'rgba(0,0,0,0)');
        
        ctx.fillStyle = gradient;
        ctx.arc(this.x, this.y, this.currentRadius, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Inicializar partículas
function initParticles() {
    particles = [];
    const numberOfParticles = Math.floor(window.innerWidth / 15); // Ajustar cantidad según ancho
    for (let i = 0; i < numberOfParticles; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    // Limpiar canvas con un rastro muy ligero para efecto de movimiento
    ctx.clearRect(0, 0, width, height);
    
    // Componer para obtener efectos de luz bonitos al superponerse
    ctx.globalCompositeOperation = 'screen'; 

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

initParticles();
animate();


// --- 3. Scroll Reveal (Aparición de elementos al hacer scroll) ---
const revealElements = document.querySelectorAll('.reveal');

const revealOnScroll = () => {
    const windowHeight = window.innerHeight;
    const elementVisible = 150;

    revealElements.forEach((reveal) => {
        const elementTop = reveal.getBoundingClientRect().top;
        if (elementTop < windowHeight - elementVisible) {
            reveal.classList.add('active');
        }
    });
};

window.addEventListener('scroll', revealOnScroll);
// Disparar una vez al inicio
revealOnScroll();


// --- 4. Manejo del Formulario de Contacto ---
function setupContactForm() {
    const contactForm = document.getElementById('contactForm');

    if (!contactForm) {
        console.error('Formulario de contacto no encontrado');
        return;
    }

    if (typeof emailjs === 'undefined') {
        console.error('EmailJS no está cargado. Verifica que el script esté incluido en el HTML.');
        return;
    }

    emailjs.init('dwf1Mds3uEJ4hiPJi');

    const formMessage = document.createElement('div');
    formMessage.id = 'formMessage';
    formMessage.style.cssText = `
        display: none;
        margin: 15px 0;
        padding: 12px;
        border-radius: 8px;
        font-weight: 500;
        text-align: center;
    `;
    contactForm.appendChild(formMessage);

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    if (!submitBtn) {
        console.error('Botón de envío no encontrado');
        return;
    }

    function showFormMessage(text, type = 'success') {
        formMessage.textContent = text;
        formMessage.style.display = 'block';

        if (type === 'success') {
            formMessage.style.backgroundColor = 'rgba(34, 197, 94, 0.12)';
            formMessage.style.color = '#22c55e';
            formMessage.style.border = '1px solid #22c55e';
        } else {
            formMessage.style.backgroundColor = 'rgba(239, 68, 68, 0.12)';
            formMessage.style.color = '#ef4444';
            formMessage.style.border = '1px solid #ef4444';
        }

        window.clearTimeout(showFormMessage.timeoutId);
        showFormMessage.timeoutId = window.setTimeout(() => {
            formMessage.style.display = 'none';
        }, 5000);
    }
    showFormMessage.timeoutId = null;

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    let isSubmitting = false;

    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        if (isSubmitting) return;
        isSubmitting = true;

        const name = contactForm.querySelector('#name')?.value.trim() || '';
        const email = contactForm.querySelector('#email')?.value.trim() || '';
        const subject = contactForm.querySelector('#subject')?.value.trim() || '';
        const message = contactForm.querySelector('#message')?.value.trim() || '';

        if (!name || !email || !subject || !message) {
            showFormMessage('Por favor, completa todos los campos obligatorios.', 'error');
            isSubmitting = false;
            return;
        }

        if (!isValidEmail(email)) {
            showFormMessage('Por favor, ingresa un correo electrónico válido.', 'error');
            isSubmitting = false;
            return;
        }

        const originalText = submitBtn.innerHTML || submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Enviando...';

        try {
            const fullMessage = `Nombre: ${name}\nEmail: ${email}\nAsunto: ${subject}\n\nMensaje:\n${message}`;
            const templateParams = {
                from_name: name,
                from_email: email,
                subject: subject,
                message: fullMessage,
                to_email: 'universomaat444@gmail.com'
            };

            console.log('Enviando email con parámetros:', templateParams);

            const response = await emailjs.send(
                'service_vtr9gw7',
                'template_msf8xvp',
                templateParams
            );

            console.log('Email enviado exitosamente:', response);
            showFormMessage('¡Mensaje enviado exitosamente! Te responderemos pronto.', 'success');
            contactForm.reset();
        } catch (error) {
            console.error('Error al enviar email:', error);

            let errorMessage = 'Error al enviar el mensaje. Por favor, intenta nuevamente.';

            if (error && error.status === 0) {
                errorMessage = 'Error de conexión. Verifica tu internet.';
            } else if (error && error.text) {
                errorMessage = `Error: ${error.text}`;
            }

            showFormMessage(errorMessage, 'error');
        } finally {
            isSubmitting = false;
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });
}

setupContactForm();
