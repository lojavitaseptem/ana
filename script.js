/**
 * Restaurante da Dona Ana - JavaScript
 * Funcionalidades interativas da landing page
 */

// ===== CONFIGURAÇÕES =====
const CONFIG = {
    // IMPORTANTE: Altere este número para o WhatsApp do restaurante no formato E.164
    // Exemplo: +5511999999999 (Brasil)
    WHATSAPP_NUMBER: '+5598984735617',
    
    // Configurações do carrossel
    SLIDER_AUTO_PLAY: true,
    SLIDER_INTERVAL: 5000,
    
    // Configurações de animação
    ANIMATION_DELAY: 100,
    SCROLL_OFFSET: 100,
    
    // Taxa de entrega
    TAXA_ENTREGA: 5.00
};

// ===== ELEMENTOS DOM =====
const elements = {
    // Header e navegação
    header: document.getElementById('header'),
    navToggle: document.getElementById('nav-toggle'),
    navMenu: document.getElementById('nav-menu'),
    navLinks: document.querySelectorAll('.nav__link'),
    
    // Cardápio
    filterBtns: document.querySelectorAll('.filter-btn'),
    cardapioItems: document.querySelectorAll('.cardapio__item'),
    
    // Galeria
    galleryItems: document.querySelectorAll('.galeria__item'),
    galleryModal: document.getElementById('gallery-modal'),
    modalOverlay: document.getElementById('modal-overlay'),
    modalClose: document.getElementById('modal-close'),
    modalPrev: document.getElementById('modal-prev'),
    modalNext: document.getElementById('modal-next'),
    modalImage: document.getElementById('modal-image'),
    
    // Depoimentos
    sliderTrack: document.getElementById('slider-track'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn'),
    dots: document.querySelectorAll('.dot'),
    
    // WhatsApp
    whatsappFloat: document.getElementById('whatsapp-float'),
    whatsappBadge: document.getElementById('whatsapp-badge'),
    
    // Progress bar
    scrollProgress: document.querySelector('.scroll-progress')
};

// ===== ESTADO GLOBAL =====
let state = {
    currentSlide: 0,
    totalSlides: 3,
    sliderInterval: null,
    currentGalleryIndex: 0,
    galleryImages: [],
    pedido: [],
    totalPedido: 0
};

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Redimensionamento da janela
window.addEventListener('resize', function() {
    // Reconfigurar pedidos se necessário
    if (document.querySelector('.pedido__section')) {
        const isMobile = window.innerWidth <= 768;
        const currentIsMobile = document.querySelector('.cardapio__card').style.cursor === 'pointer';
        
        if (isMobile !== currentIsMobile) {
            // Limpar event listeners existentes
            const cards = document.querySelectorAll('.cardapio__card');
            cards.forEach(card => {
                card.replaceWith(card.cloneNode(true));
            });
            
            // Reconfigurar
            setupPedidos();
        }
    }
});

function initializeApp() {
    // Verificar se os elementos existem antes de configurar
    if (elements.navToggle) setupNavigation();
    if (elements.scrollProgress) setupScrollEffects();
    if (elements.filterBtns.length > 0) setupCardapioFilters();
    if (elements.galleryItems.length > 0) setupGallery();
    if (elements.sliderTrack) setupDepoimentosSlider();
    if (elements.whatsappFloat) setupWhatsApp();
    setupAnimations();
    setupPedidos();
    
    console.log('🍽️ Restaurante da Dona Ana - Landing page carregada com sucesso!');
}

// ===== NAVEGAÇÃO =====
function setupNavigation() {
    if (!elements.navToggle) return;
    
    // Menu mobile toggle
    elements.navToggle.addEventListener('click', toggleMobileMenu);
    
    // Fechar menu ao clicar em link
    elements.navLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });
    
    // Scroll suave para seções (apenas links internos)
    elements.navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Se for um link interno (#), fazer scroll suave
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(href);
                
                if (targetSection) {
                    const headerHeight = elements.header ? elements.header.offsetHeight : 80;
                    const targetPosition = targetSection.offsetTop - headerHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
    
    // Atualizar link ativo baseado no scroll (apenas na página principal)
    if (window.location.pathname === '/' || window.location.pathname.endsWith('index.html')) {
        window.addEventListener('scroll', updateActiveNavLink);
    }
}

function toggleMobileMenu() {
    elements.navMenu.classList.toggle('active');
    elements.navToggle.classList.toggle('active');
    document.body.classList.toggle('menu-open');
}

function closeMobileMenu() {
    elements.navMenu.classList.remove('active');
    elements.navToggle.classList.remove('active');
    document.body.classList.remove('menu-open');
}

function scrollToSection(sectionId) {
    const section = document.querySelector(sectionId);
    if (section) {
        const headerHeight = elements.header.offsetHeight;
        const targetPosition = section.offsetTop - headerHeight;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPos = window.scrollY + 150;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            elements.navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ===== EFEITOS DE SCROLL =====
function setupScrollEffects() {
    if (!elements.header) return;
    
    // Header sticky com efeito
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            elements.header.classList.add('scrolled');
        } else {
            elements.header.classList.remove('scrolled');
        }
    });
    
    // Barra de progresso (se existir)
    if (elements.scrollProgress) {
        window.addEventListener('scroll', updateScrollProgress);
    }
}

function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    
    elements.scrollProgress.style.width = scrollPercent + '%';
}


// ===== FILTROS DO CARDÁPIO =====
function setupCardapioFilters() {
    if (elements.filterBtns.length === 0) return;
    
    // Event listeners para botões de filtro (mobile)
    elements.filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Atualizar botões ativos
            elements.filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Atualizar botões da sidebar
            const sidebarBtns = document.querySelectorAll('.sidebar__btn');
            sidebarBtns.forEach(b => b.classList.remove('active'));
            const sidebarBtn = document.querySelector(`.sidebar__btn[data-filter="${filter}"]`);
            if (sidebarBtn) {
                sidebarBtn.classList.add('active');
            }
            
            // Filtrar itens
            filterCardapioItems(filter);
        });
    });
    
    // Event listeners para sidebar (desktop)
    const sidebarBtns = document.querySelectorAll('.sidebar__btn');
    if (sidebarBtns.length) {
        sidebarBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                
                // Atualizar botões da sidebar
                sidebarBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                // Atualizar botões mobile
                elements.filterBtns.forEach(b => b.classList.remove('active'));
                const mobileBtn = document.querySelector(`.filter-btn[data-filter="${filter}"]`);
                if (mobileBtn) {
                    mobileBtn.classList.add('active');
                }
                
                // Filtrar itens
                filterCardapioItems(filter);
            });
        });
    }
}

function filterCardapioItems(filter) {
    if (elements.cardapioItems.length === 0) return;
    
    // Atualizar título e subtítulo baseado na categoria
    updateCardapioHeader(filter);
    
    elements.cardapioItems.forEach((item, index) => {
        const category = item.getAttribute('data-category');
        
        if (filter === 'all' || category === filter) {
            item.classList.remove('hidden');
            // Animação de entrada com delay escalonado
            setTimeout(() => {
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            }, index * 50);
        } else {
            item.classList.add('hidden');
            item.style.opacity = '0';
            item.style.transform = 'translateY(20px)';
        }
    });
}

function updateCardapioHeader(filter) {
    const titleElement = document.getElementById('cardapio-title');
    const subtitleElement = document.getElementById('cardapio-subtitle');
    
    if (!titleElement || !subtitleElement) return;
    
    const categoryInfo = {
        'all': {
            title: 'Nosso Cardápio',
            icon: 'fas fa-book-open',
            subtitle: 'Sabores tradicionais preparados com ingredientes frescos e muito carinho'
        },
        'entradas': {
            title: 'Entradas',
            icon: 'fas fa-leaf',
            subtitle: 'Aperitivos e entradas para começar sua refeição com sabor'
        },
        'principais': {
            title: 'Pratos Principais',
            icon: 'fas fa-utensils',
            subtitle: 'Pratos principais com carnes, massas e opções vegetarianas'
        },
        'sobremesas': {
            title: 'Sobremesas',
            icon: 'fas fa-ice-cream',
            subtitle: 'Doces e sobremesas para finalizar sua refeição com doçura'
        },
        'bebidas': {
            title: 'Bebidas',
            icon: 'fas fa-glass-martini',
            subtitle: 'Bebidas refrescantes, sucos naturais e drinks especiais'
        }
    };
    
    const info = categoryInfo[filter] || categoryInfo['all'];
    
    titleElement.innerHTML = `<i class="${info.icon}"></i> ${info.title}`;
    subtitleElement.textContent = info.subtitle;
    
    // Adicionar animação suave
    titleElement.style.animation = 'fadeInUp 0.5s ease forwards';
    subtitleElement.style.animation = 'fadeInUp 0.5s ease forwards';
    subtitleElement.style.animationDelay = '0.1s';
}

// ===== GALERIA =====
function setupGallery() {
    if (elements.galleryItems.length === 0) return;
    
    // Coletar todas as imagens da galeria
    state.galleryImages = Array.from(elements.galleryItems).map(item => {
        const img = item.querySelector('img');
        return {
            src: img.src,
            alt: img.alt
        };
    });
    
    // Adicionar event listeners
    elements.galleryItems.forEach((item, index) => {
        item.addEventListener('click', () => openGalleryModal(index));
    });
    
    // Modal controls (verificar se existem)
    if (elements.modalClose) {
        elements.modalClose.addEventListener('click', closeGalleryModal);
    }
    if (elements.modalOverlay) {
        elements.modalOverlay.addEventListener('click', closeGalleryModal);
    }
    if (elements.modalPrev) {
        elements.modalPrev.addEventListener('click', showPreviousImage);
    }
    if (elements.modalNext) {
        elements.modalNext.addEventListener('click', showNextImage);
    }
    
    // Navegação por teclado
    document.addEventListener('keydown', handleGalleryKeyboard);
}

function openGalleryModal(index) {
    if (!elements.galleryModal) return;
    
    state.currentGalleryIndex = index;
    updateModalImage();
    elements.galleryModal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeGalleryModal() {
    if (!elements.galleryModal) return;
    
    elements.galleryModal.classList.remove('active');
    document.body.style.overflow = '';
}

function showPreviousImage() {
    state.currentGalleryIndex = state.currentGalleryIndex > 0 
        ? state.currentGalleryIndex - 1 
        : state.galleryImages.length - 1;
    updateModalImage();
}

function showNextImage() {
    state.currentGalleryIndex = state.currentGalleryIndex < state.galleryImages.length - 1 
        ? state.currentGalleryIndex + 1 
        : 0;
    updateModalImage();
}

function updateModalImage() {
    if (!elements.modalImage || !state.galleryImages[state.currentGalleryIndex]) return;
    
    const currentImage = state.galleryImages[state.currentGalleryIndex];
    elements.modalImage.src = currentImage.src;
    elements.modalImage.alt = currentImage.alt;
}

function handleGalleryKeyboard(e) {
    if (!elements.galleryModal || !elements.galleryModal.classList.contains('active')) return;
    
    switch (e.key) {
        case 'Escape':
            closeGalleryModal();
            break;
        case 'ArrowLeft':
            showPreviousImage();
            break;
        case 'ArrowRight':
            showNextImage();
            break;
    }
}

// ===== DEPOIMENTOS SLIDER =====
function setupDepoimentosSlider() {
    if (!elements.sliderTrack) return;
    
    // Event listeners (verificar se existem)
    if (elements.prevBtn) {
        elements.prevBtn.addEventListener('click', showPreviousSlide);
    }
    if (elements.nextBtn) {
        elements.nextBtn.addEventListener('click', showNextSlide);
    }
    
    // Dots navigation
    elements.dots.forEach((dot, index) => {
        dot.addEventListener('click', () => goToSlide(index));
    });
    
    // Auto play
    if (CONFIG.SLIDER_AUTO_PLAY) {
        startSliderAutoPlay();
        
        // Pausar auto play ao interagir
        const sliderContainer = document.querySelector('.depoimentos__slider');
        if (sliderContainer) {
            sliderContainer.addEventListener('mouseenter', stopSliderAutoPlay);
            sliderContainer.addEventListener('mouseleave', startSliderAutoPlay);
        }
    }
}

function showPreviousSlide() {
    state.currentSlide = state.currentSlide > 0 
        ? state.currentSlide - 1 
        : state.totalSlides - 1;
    updateSlider();
}

function showNextSlide() {
    state.currentSlide = state.currentSlide < state.totalSlides - 1 
        ? state.currentSlide + 1 
        : 0;
    updateSlider();
}

function goToSlide(index) {
    state.currentSlide = index;
    updateSlider();
}

function updateSlider() {
    if (!elements.sliderTrack) return;
    
    // Atualizar posição do track
    const translateX = -state.currentSlide * 100;
    elements.sliderTrack.style.transform = `translateX(${translateX}%)`;
    
    // Atualizar slides
    const slides = document.querySelectorAll('.slider__slide');
    slides.forEach((slide, index) => {
        slide.classList.toggle('active', index === state.currentSlide);
    });
    
    // Atualizar dots
    elements.dots.forEach((dot, index) => {
        dot.classList.toggle('active', index === state.currentSlide);
    });
}

function startSliderAutoPlay() {
    stopSliderAutoPlay(); // Limpar interval anterior
    state.sliderInterval = setInterval(showNextSlide, CONFIG.SLIDER_INTERVAL);
}

function stopSliderAutoPlay() {
    if (state.sliderInterval) {
        clearInterval(state.sliderInterval);
        state.sliderInterval = null;
    }
}

// ===== WHATSAPP =====
function setupWhatsApp() {
    if (!elements.whatsappFloat) return;
    
    // Event listener para o botão flutuante
    elements.whatsappFloat.addEventListener('click', function(e) {
        e.preventDefault();
        openWhatsApp();
    });
    
    // Simular badge dinâmico (pode ser conectado a um sistema real)
    if (elements.whatsappBadge) {
        updateWhatsAppBadge();
    }
}

function openWhatsApp() {
    const message = `🍽️ Olá! Gostaria de saber mais sobre o Restaurante da Dona Ana.

Gostaria de informações sobre:
• Cardápio e pratos
• Horário de funcionamento
• Localização
• Outras informações

Obrigado!`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
}

function updateWhatsAppBadge() {
    if (!elements.whatsappBadge) return;
    
    // Simular notificações (pode ser conectado a um sistema real)
    const notifications = Math.floor(Math.random() * 3);
    if (notifications > 0) {
        elements.whatsappBadge.textContent = notifications;
        elements.whatsappBadge.style.display = 'flex';
    } else {
        elements.whatsappBadge.style.display = 'none';
    }
}

// ===== ANIMAÇÕES =====
function setupAnimations() {
    // Intersection Observer para animações de entrada
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Elementos para animar
    const animatedElements = document.querySelectorAll(`
        .section__header,
        .cardapio__item,
        .galeria__item,
        .depoimento__card,
        .sobre__text,
        .sobre__images,
        .contato__info,
        .info__card
    `);
    
    animatedElements.forEach((element, index) => {
        element.classList.add('fade-in');
        element.style.animationDelay = `${index * CONFIG.ANIMATION_DELAY}ms`;
        observer.observe(element);
    });
    
    // Parallax sutil em imagens
    setupParallax();
}

function setupParallax() {
    const parallaxElements = document.querySelectorAll('.hero__img, .sobre__image img');
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        
        parallaxElements.forEach(element => {
            const rate = scrolled * -0.5;
            element.style.transform = `translateY(${rate}px)`;
        });
    });
}

// ===== UTILITÁRIOS =====
function showNotification(message, type = 'info') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.innerHTML = `
        <div class="notification__content">
            <span class="notification__message">${message}</span>
            <button class="notification__close">&times;</button>
        </div>
    `;
    
    // Estilos inline para a notificação
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#27ae60' : type === 'error' ? '#e74c3c' : '#3498db'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
        max-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    // Animar entrada
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remover após 5 segundos
    setTimeout(() => {
        removeNotification(notification);
    }, 5000);
    
    // Botão de fechar
    const closeBtn = notification.querySelector('.notification__close');
    closeBtn.addEventListener('click', () => removeNotification(notification));
}

function removeNotification(notification) {
    notification.style.transform = 'translateX(400px)';
    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 300);
}

// ===== PERFORMANCE E OTIMIZAÇÕES =====
// Debounce para eventos de scroll
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle para eventos frequentes
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// Aplicar debounce/throttle aos eventos
window.addEventListener('scroll', throttle(updateScrollProgress, 16));
window.addEventListener('scroll', debounce(updateActiveNavLink, 100));

// ===== ACESSIBILIDADE =====
// Navegação por teclado
document.addEventListener('keydown', function(e) {
    // ESC para fechar modais
    if (e.key === 'Escape') {
        if (elements.galleryModal && elements.galleryModal.classList.contains('active')) {
            closeGalleryModal();
        }
        closeMobileMenu();
    }
    
    // Tab navigation melhorada
    if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
    }
});

// Remover classe de navegação por teclado ao usar mouse
document.addEventListener('mousedown', function() {
    document.body.classList.remove('keyboard-navigation');
});

// ===== SISTEMA DE PEDIDOS =====
function setupPedidos() {
    // Verificar se estamos na página do cardápio
    if (!document.querySelector('.pedido__section')) return;
    
    // Verificar se é mobile para usar popup
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
        setupMobilePedidos();
    } else {
        setupDesktopPedidos();
    }
    
    // Event listeners para limpar pedido
    const limparBtn = document.getElementById('limpar-pedido');
    if (limparBtn) {
        limparBtn.addEventListener('click', limparPedido);
    }
    
    // Event listener para formulário de pedido
    const formPedido = document.getElementById('form-pedido');
    if (formPedido) {
        formPedido.addEventListener('submit', handlePedidoSubmit);
    }
    
    // Máscara para telefone
    const telefoneInput = document.getElementById('cliente-telefone');
    if (telefoneInput) {
        telefoneInput.addEventListener('input', formatPhoneNumber);
    }
}

function setupMobilePedidos() {
    // Event listeners para cards do cardápio (mobile)
    const cardapioCards = document.querySelectorAll('.cardapio__card');
    cardapioCards.forEach(card => {
        card.addEventListener('click', function() {
            openOptionsPopup(this);
        });
    });
    
    // Event listeners do popup
    const popupOverlay = document.getElementById('popup-overlay');
    const popupClose = document.getElementById('popup-close');
    const popupCancel = document.getElementById('popup-cancel');
    const popupAdd = document.getElementById('popup-add');
    
    if (popupClose) {
        popupClose.addEventListener('click', closeOptionsPopup);
    }
    
    if (popupCancel) {
        popupCancel.addEventListener('click', closeOptionsPopup);
    }
    
    if (popupAdd) {
        popupAdd.addEventListener('click', addFromPopup);
    }
    
    if (popupOverlay) {
        popupOverlay.addEventListener('click', function(e) {
            if (e.target === popupOverlay) {
                closeOptionsPopup();
            }
        });
    }
}

function setupDesktopPedidos() {
    // Event listeners para botões de adicionar (desktop)
    const addButtons = document.querySelectorAll('.btn--add');
    addButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            addToPedido(this);
        });
    });
}

function addToPedido(button) {
    const itemName = button.getAttribute('data-item');
    const basePrice = parseFloat(button.getAttribute('data-base-price'));
    
    // Coletar opções selecionadas
    const card = button.closest('.cardapio__card');
    const options = [];
    let totalPrice = basePrice;
    
    // Coletar opções de radio buttons
    const radioGroups = card.querySelectorAll('input[type="radio"]:checked');
    radioGroups.forEach(radio => {
        const price = parseFloat(radio.getAttribute('data-price') || 0);
        const label = radio.closest('.option__choice').querySelector('span').textContent;
        options.push(label);
        totalPrice += price;
    });
    
    // Verificar se o item já existe no pedido
    const existingItem = state.pedido.find(item => 
        item.name === itemName && 
        JSON.stringify(item.options) === JSON.stringify(options)
    );
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        state.pedido.push({
            name: itemName,
            options: options,
            price: totalPrice,
            quantity: 1
        });
    }
    
    updatePedidoDisplay();
    showNotification(`${itemName} adicionado ao pedido!`, 'success');
}

function updatePedidoDisplay() {
    const pedidoItems = document.getElementById('pedido-items');
    const pedidoSummary = document.getElementById('pedido-summary');
    const pedidoForm = document.getElementById('pedido-form');
    
    if (!pedidoItems) return;
    
    if (state.pedido.length === 0) {
        // Carrinho vazio
        pedidoItems.innerHTML = `
            <div class="pedido__empty">
                <i class="fas fa-shopping-cart"></i>
                <p>Seu carrinho está vazio</p>
                <span>Adicione itens do cardápio</span>
            </div>
        `;
        if (pedidoSummary) pedidoSummary.style.display = 'none';
        if (pedidoForm) pedidoForm.style.display = 'none';
    } else {
        // Mostrar itens do pedido
        pedidoItems.innerHTML = state.pedido.map((item, index) => `
            <div class="pedido__item">
                <div class="pedido__item-info">
                    <div class="pedido__item-name">${item.name}</div>
                    ${item.options.length > 0 ? `<div class="pedido__item-options">${item.options.join(', ')}</div>` : ''}
                    <div class="pedido__item-price">R$ ${item.price.toFixed(2)}</div>
                </div>
                <div class="pedido__item-controls">
                    <button class="quantity__btn" onclick="updateQuantity(${index}, -1)">-</button>
                    <span class="quantity__value">${item.quantity}</span>
                    <button class="quantity__btn" onclick="updateQuantity(${index}, 1)">+</button>
                    <button class="remove__btn" onclick="removeItem(${index})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `).join('');
        
        // Calcular totais
        const subtotal = state.pedido.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const total = subtotal + CONFIG.TAXA_ENTREGA;
        
        const subtotalElement = document.getElementById('subtotal');
        const totalElement = document.getElementById('total');
        
        if (subtotalElement) subtotalElement.textContent = `R$ ${subtotal.toFixed(2)}`;
        if (totalElement) totalElement.textContent = `R$ ${total.toFixed(2)}`;
        
        if (pedidoSummary) pedidoSummary.style.display = 'block';
        if (pedidoForm) pedidoForm.style.display = 'block';
    }
}

function updateQuantity(index, change) {
    state.pedido[index].quantity += change;
    
    if (state.pedido[index].quantity <= 0) {
        state.pedido.splice(index, 1);
    }
    
    updatePedidoDisplay();
}

function removeItem(index) {
    state.pedido.splice(index, 1);
    updatePedidoDisplay();
    showNotification('Item removido do pedido', 'info');
}

function limparPedido() {
    if (state.pedido.length === 0) return;
    
    if (confirm('Tem certeza que deseja limpar todo o pedido?')) {
        state.pedido = [];
        updatePedidoDisplay();
        showNotification('Pedido limpo!', 'info');
    }
}

function handlePedidoSubmit(e) {
    e.preventDefault();
    
    if (state.pedido.length === 0) {
        showNotification('Adicione itens ao pedido primeiro!', 'error');
        return;
    }
    
    const formData = new FormData(e.target);
    const clienteData = {
        nome: formData.get('nome'),
        telefone: formData.get('telefone'),
        endereco: formData.get('endereco'),
        observacoes: formData.get('observacoes') || ''
    };
    
    // Validar dados
    if (!clienteData.nome || !clienteData.telefone || !clienteData.endereco) {
        showNotification('Preencha todos os campos obrigatórios!', 'error');
        return;
    }
    
    // Enviar pedido para WhatsApp
    sendPedidoToWhatsApp(clienteData);
}

function sendPedidoToWhatsApp(clienteData) {
    const subtotal = state.pedido.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + CONFIG.TAXA_ENTREGA;
    
    let message = `🍽️ *NOVO PEDIDO - Restaurante da Dona Ana*\n\n`;
    
    // Dados do cliente
    message += `👤 *Cliente:* ${clienteData.nome}\n`;
    message += `📞 *Telefone:* ${clienteData.telefone}\n`;
    message += `📍 *Endereço:* ${clienteData.endereco}\n\n`;
    
    // Itens do pedido
    message += `🛒 *ITENS DO PEDIDO:*\n`;
    state.pedido.forEach((item, index) => {
        message += `${index + 1}. ${item.name} (${item.quantity}x)\n`;
        if (item.options.length > 0) {
            message += `   Opções: ${item.options.join(', ')}\n`;
        }
        message += `   R$ ${item.price.toFixed(2)} cada\n\n`;
    });
    
    // Resumo financeiro
    message += `💰 *RESUMO:*\n`;
    message += `Subtotal: R$ ${subtotal.toFixed(2)}\n`;
    message += `Taxa de entrega: R$ ${CONFIG.TAXA_ENTREGA.toFixed(2)}\n`;
    message += `*TOTAL: R$ ${total.toFixed(2)}*\n\n`;
    
    if (clienteData.observacoes) {
        message += `📝 *Observações:* ${clienteData.observacoes}\n\n`;
    }
    
    message += `_Pedido feito através do site_`;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    // Abrir WhatsApp
    window.open(whatsappUrl, '_blank');
    
    // Mostrar confirmação
    showNotification('Redirecionando para o WhatsApp...', 'success');
    
    // Limpar pedido após envio
    setTimeout(() => {
        state.pedido = [];
        updatePedidoDisplay();
        e.target.reset();
    }, 2000);
}

function formatPhoneNumber(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length <= 11) {
        if (value.length <= 2) {
            value = value.replace(/(\d{0,2})/, '($1');
        } else if (value.length <= 6) {
            value = value.replace(/(\d{2})(\d{0,4})/, '($1) $2');
        } else if (value.length <= 10) {
            value = value.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
        } else {
            value = value.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
        }
    }
    
    e.target.value = value;
}

// ===== FUNÇÕES DO POPUP =====
let currentPopupItem = null;

function openOptionsPopup(card) {
    const popupOverlay = document.getElementById('popup-overlay');
    const popupTitle = document.getElementById('popup-title');
    const popupImage = document.getElementById('popup-image');
    const popupDescription = document.getElementById('popup-description');
    const popupOptions = document.getElementById('popup-options');
    const popupPrice = document.getElementById('popup-price');
    
    if (!popupOverlay) return;
    
    // Coletar dados do card
    const itemName = card.querySelector('.cardapio__name').textContent;
    const itemDescription = card.querySelector('.cardapio__description').textContent;
    const itemImage = card.querySelector('.cardapio__image img').src;
    const itemImageAlt = card.querySelector('.cardapio__image img').alt;
    const basePrice = parseFloat(card.querySelector('.btn--add').getAttribute('data-base-price'));
    
    // Armazenar item atual
    currentPopupItem = {
        name: itemName,
        description: itemDescription,
        image: itemImage,
        imageAlt: itemImageAlt,
        basePrice: basePrice,
        card: card
    };
    
    // Preencher popup
    popupTitle.textContent = itemName;
    popupImage.src = itemImage;
    popupImage.alt = itemImageAlt;
    popupDescription.textContent = itemDescription;
    popupPrice.textContent = `R$ ${basePrice.toFixed(2)}`;
    
    // Gerar opções
    generatePopupOptions(card, popupOptions);
    
    // Mostrar popup
    popupOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function generatePopupOptions(card, container) {
    const optionsContainer = card.querySelector('.cardapio__options');
    
    if (!optionsContainer) {
        container.innerHTML = '<p style="text-align: center; color: var(--color-gray);">Nenhuma opção disponível</p>';
        return;
    }
    
    const optionGroups = optionsContainer.querySelectorAll('.option__group');
    let html = '';
    
    optionGroups.forEach((group, groupIndex) => {
        const label = group.querySelector('.option__label').textContent;
        const choices = group.querySelectorAll('.option__choice');
        
        html += `
            <div class="popup-option-group">
                <label class="popup-option-label">${label}</label>
                <div class="popup-option-choices">
        `;
        
        choices.forEach((choice, choiceIndex) => {
            const input = choice.querySelector('input[type="radio"]');
            const text = choice.querySelector('span').textContent;
            const price = parseFloat(input.getAttribute('data-price') || 0);
            const isChecked = input.checked;
            
            html += `
                <div class="popup-option-choice ${isChecked ? 'selected' : ''}" 
                     data-group="${groupIndex}" 
                     data-choice="${choiceIndex}" 
                     data-price="${price}">
                    <input type="radio" name="popup_group_${groupIndex}" value="${input.value}" ${isChecked ? 'checked' : ''}>
                    <span class="popup-option-text">${text}</span>
                </div>
            `;
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    
    // Adicionar event listeners para as opções
    container.querySelectorAll('.popup-option-choice').forEach(choice => {
        choice.addEventListener('click', function() {
            // Remover seleção do grupo
            const group = this.getAttribute('data-group');
            container.querySelectorAll(`[data-group="${group}"]`).forEach(c => c.classList.remove('selected'));
            
            // Selecionar opção atual
            this.classList.add('selected');
            this.querySelector('input').checked = true;
            
            // Atualizar preço
            updatePopupPrice();
        });
    });
}

function updatePopupPrice() {
    const popupPrice = document.getElementById('popup-price');
    if (!popupPrice || !currentPopupItem) return;
    
    let totalPrice = currentPopupItem.basePrice;
    
    // Calcular preço das opções selecionadas
    const selectedOptions = document.querySelectorAll('.popup-option-choice.selected');
    selectedOptions.forEach(option => {
        const price = parseFloat(option.getAttribute('data-price') || 0);
        totalPrice += price;
    });
    
    popupPrice.textContent = `R$ ${totalPrice.toFixed(2)}`;
}

function addFromPopup() {
    if (!currentPopupItem) return;
    
    const selectedOptions = document.querySelectorAll('.popup-option-choice.selected');
    const options = [];
    let totalPrice = currentPopupItem.basePrice;
    
    selectedOptions.forEach(option => {
        const text = option.querySelector('.popup-option-text').textContent;
        const price = parseFloat(option.getAttribute('data-price') || 0);
        options.push(text);
        totalPrice += price;
    });
    
    // Verificar se o item já existe no pedido
    const existingItem = state.pedido.find(item => 
        item.name === currentPopupItem.name && 
        JSON.stringify(item.options) === JSON.stringify(options)
    );
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        state.pedido.push({
            name: currentPopupItem.name,
            options: options,
            price: totalPrice,
            quantity: 1
        });
    }
    
    updatePedidoDisplay();
    showNotification(`${currentPopupItem.name} adicionado ao pedido!`, 'success');
    closeOptionsPopup();
}

function closeOptionsPopup() {
    const popupOverlay = document.getElementById('popup-overlay');
    if (popupOverlay) {
        popupOverlay.classList.remove('active');
        document.body.style.overflow = '';
        currentPopupItem = null;
    }
}

// ===== INSTRUÇÕES PARA PERSONALIZAÇÃO =====
/*
INSTRUÇÕES PARA PERSONALIZAÇÃO:

1. NÚMERO DO WHATSAPP:
   - Altere a variável CONFIG.WHATSAPP_NUMBER no formato E.164
   - Exemplo: '+5511999999999' (Brasil)
   - Exemplo: '+1234567890' (EUA)

2. TAXA DE ENTREGA:
   - Altere a variável CONFIG.TAXA_ENTREGA para o valor desejado
   - Exemplo: 5.00 para R$ 5,00

3. IMAGENS:
   - Substitua as URLs do Unsplash pelas imagens reais do restaurante
   - Mantenha as proporções recomendadas para melhor visualização

4. CONTEÚDO:
   - Atualize textos, preços e informações de contato
   - Personalize o cardápio com os pratos reais
   - Adicione opções personalizáveis para cada prato

5. CORES:
   - As cores podem ser alteradas nas variáveis CSS no arquivo style.css
   - Paleta atual: terracota (#C75A31), creme (#FFF7ED), verde-escuro (#234127)

6. FUNCIONALIDADES:
   - Sistema de pedidos completo como iFood
   - Opções personalizáveis para cada prato
   - Carrinho de compras funcional
   - Envio automático para WhatsApp
   - Todas as animações e interações funcionais
   - Site totalmente responsivo

7. SEO E PERFORMANCE:
   - Adicione meta tags específicas se necessário
   - Otimize as imagens para web
   - Configure analytics se desejado
*/
