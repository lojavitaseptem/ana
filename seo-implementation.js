/**
 * SEO e Branding Implementation
 * Sistema completo de SEO e branding para o Restaurante da Dona Ana
 */

class SEOBrandingManager {
    constructor() {
        this.config = null;
        this.branding = null;
        this.init();
    }

    async init() {
        try {
            // Carregar configurações
            await this.loadConfigurations();
            
            // Aplicar SEO
            this.applySEO();
            
            // Aplicar branding
            this.applyBranding();
            
            // Configurar analytics
            this.setupAnalytics();
            
            // Configurar structured data
            this.setupStructuredData();
            
            console.log('✅ SEO e Branding configurados com sucesso!');
        } catch (error) {
            console.error('❌ Erro ao configurar SEO e Branding:', error);
        }
    }

    async loadConfigurations() {
        try {
            const seoResponse = await fetch('seo-config.json');
            const brandingResponse = await fetch('branding-guide.json');
            
            this.config = await seoResponse.json();
            this.branding = await brandingResponse.json();
        } catch (error) {
            console.warn('⚠️ Arquivos de configuração não encontrados, usando configurações padrão');
            this.loadDefaultConfig();
        }
    }

    loadDefaultConfig() {
        this.config = {
            site: {
                name: "Restaurante da Dona Ana",
                description: "Restaurante familiar com pratos tradicionais e modernos",
                url: "https://vitasepteme.github.io/ana"
            },
            seo: {
                title: {
                    home: "Restaurante da Dona Ana | Culinária Tradicional e Moderna"
                },
                meta: {
                    description: {
                        home: "Descubra o Restaurante da Dona Ana! Pratos tradicionais e modernos, ambiente aconchegante e delivery rápido."
                    }
                }
            }
        };

        this.branding = {
            brand: {
                name: "Restaurante da Dona Ana",
                tagline: "Sabor que vem do coração"
            },
            visualIdentity: {
                colors: {
                    primary: { terracotta: "#C75A31" },
                    secondary: { darkGreen: "#234127" },
                    neutral: { cream: "#FFF7ED" }
                }
            }
        };
    }

    applySEO() {
        const currentPage = this.getCurrentPage();
        
        // Título da página
        document.title = this.config.seo.title[currentPage] || this.config.seo.title.home;
        
        // Meta description
        this.setMetaTag('description', this.config.seo.meta.description[currentPage] || this.config.seo.meta.description.home);
        
        // Meta keywords
        if (this.config.seo.meta.keywords[currentPage]) {
            this.setMetaTag('keywords', this.config.seo.meta.keywords[currentPage]);
        }
        
        // Open Graph
        this.setupOpenGraph(currentPage);
        
        // Twitter Cards
        this.setupTwitterCards();
        
        // Canonical URL
        this.setCanonicalURL();
        
        // Robots
        this.setMetaTag('robots', 'index, follow');
        
        // Language
        this.setMetaTag('language', 'pt-BR');
        
        // Author
        this.setMetaTag('author', this.config.site.name);
        
        // Viewport
        this.setMetaTag('viewport', 'width=device-width, initial-scale=1.0');
    }

    applyBranding() {
        // Aplicar cores da marca
        this.applyBrandColors();
        
        // Aplicar tipografia
        this.applyBrandTypography();
        
        // Aplicar logo
        this.applyBrandLogo();
        
        // Aplicar mensagens da marca
        this.applyBrandMessages();
    }

    applyBrandColors() {
        const root = document.documentElement;
        const colors = this.branding.visualIdentity.colors;
        
        // CSS Variables
        root.style.setProperty('--color-primary', colors.primary.terracotta);
        root.style.setProperty('--color-secondary', colors.secondary.darkGreen);
        root.style.setProperty('--color-neutral', colors.neutral.cream);
        
        // Meta theme-color
        this.setMetaTag('theme-color', colors.primary.terracotta);
    }

    applyBrandTypography() {
        // Carregar fontes do Google Fonts
        this.loadGoogleFonts();
    }

    loadGoogleFonts() {
        const fonts = [
            'Playfair+Display:wght@400;500;600;700',
            'Poppins:wght@300;400;500;600;700',
            'Dancing+Script:wght@400;700'
        ];
        
        const link = document.createElement('link');
        link.rel = 'preconnect';
        link.href = 'https://fonts.googleapis.com';
        document.head.appendChild(link);
        
        const link2 = document.createElement('link');
        link2.rel = 'preconnect';
        link2.href = 'https://fonts.gstatic.com';
        link2.crossOrigin = 'anonymous';
        document.head.appendChild(link2);
        
        const fontLink = document.createElement('link');
        fontLink.rel = 'stylesheet';
        fontLink.href = `https://fonts.googleapis.com/css2?${fonts.join('&')}&display=swap`;
        document.head.appendChild(fontLink);
    }

    applyBrandLogo() {
        // Aplicar favicon
        this.setFavicon();
        
        // Aplicar logo no header se existir
        const logo = document.querySelector('.nav__logo img');
        if (logo && this.branding.visualIdentity.logo.primary) {
            logo.src = this.branding.visualIdentity.logo.primary;
            logo.alt = this.branding.brand.name;
        }
    }

    applyBrandMessages() {
        // Aplicar tagline
        const tagline = document.querySelector('.hero__tagline');
        if (tagline) {
            tagline.textContent = this.branding.brand.tagline;
        }
        
        // Aplicar headlines
        this.updateHeadlines();
    }

    updateHeadlines() {
        const headlines = this.branding.messaging.headlines;
        
        // Hero headline
        const heroTitle = document.querySelector('.hero__title');
        if (heroTitle && headlines.hero) {
            heroTitle.textContent = headlines.hero;
        }
        
        // Section titles
        const menuTitle = document.querySelector('.cardapio .section__title');
        if (menuTitle && headlines.menu) {
            menuTitle.textContent = headlines.menu;
        }
    }

    setupOpenGraph(page) {
        const og = this.config.seo.openGraph;
        
        this.setMetaTag('og:type', og.type);
        this.setMetaTag('og:title', this.config.seo.title[page]);
        this.setMetaTag('og:description', this.config.seo.meta.description[page]);
        this.setMetaTag('og:url', window.location.href);
        this.setMetaTag('og:site_name', og.site_name);
        this.setMetaTag('og:locale', og.locale);
        
        if (og.images[page]) {
            this.setMetaTag('og:image', og.images[page]);
            this.setMetaTag('og:image:width', '1200');
            this.setMetaTag('og:image:height', '630');
        }
    }

    setupTwitterCards() {
        const twitter = this.config.seo.twitter;
        
        this.setMetaTag('twitter:card', twitter.card);
        this.setMetaTag('twitter:site', twitter.site);
        this.setMetaTag('twitter:creator', twitter.creator);
        this.setMetaTag('twitter:title', document.title);
        this.setMetaTag('twitter:description', this.getMetaContent('description'));
        this.setMetaTag('twitter:image', this.getMetaContent('og:image'));
    }

    setupStructuredData() {
        // Restaurant structured data
        this.addStructuredData('restaurant', this.config.seo.structuredData.restaurant);
        
        // Menu structured data (apenas na página do cardápio)
        if (this.getCurrentPage() === 'menu') {
            this.addStructuredData('menu', this.config.seo.structuredData.menu);
        }
        
        // Organization structured data
        this.addStructuredData('organization', this.config.seo.structuredData.organization);
    }

    setupAnalytics() {
        // Google Analytics
        if (this.config.analytics?.googleAnalytics?.trackingId) {
            this.loadGoogleAnalytics();
        }
        
        // Google Tag Manager
        if (this.config.analytics?.googleTagManager?.containerId) {
            this.loadGoogleTagManager();
        }
        
        // Facebook Pixel
        if (this.config.analytics?.facebookPixel?.pixelId) {
            this.loadFacebookPixel();
        }
    }

    loadGoogleAnalytics() {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${this.config.analytics.googleAnalytics.trackingId}`;
        document.head.appendChild(script);
        
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', this.config.analytics.googleAnalytics.trackingId);
    }

    loadGoogleTagManager() {
        const script = document.createElement('script');
        script.innerHTML = `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${this.config.analytics.googleTagManager.containerId}');
        `;
        document.head.appendChild(script);
    }

    loadFacebookPixel() {
        const script = document.createElement('script');
        script.innerHTML = `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${this.config.analytics.facebookPixel.pixelId}');
            fbq('track', 'PageView');
        `;
        document.head.appendChild(script);
    }

    // Métodos auxiliares
    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('cardapio')) return 'menu';
        if (path.includes('sobre')) return 'about';
        if (path.includes('contato')) return 'contact';
        return 'home';
    }

    setMetaTag(name, content) {
        let meta = document.querySelector(`meta[name="${name}"]`) || 
                   document.querySelector(`meta[property="${name}"]`);
        
        if (!meta) {
            meta = document.createElement('meta');
            if (name.startsWith('og:') || name.startsWith('twitter:')) {
                meta.setAttribute('property', name);
            } else {
                meta.setAttribute('name', name);
            }
            document.head.appendChild(meta);
        }
        
        meta.setAttribute('content', content);
    }

    getMetaContent(name) {
        const meta = document.querySelector(`meta[name="${name}"]`) || 
                     document.querySelector(`meta[property="${name}"]`);
        return meta ? meta.getAttribute('content') : '';
    }

    setCanonicalURL() {
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.rel = 'canonical';
            document.head.appendChild(canonical);
        }
        canonical.href = window.location.href;
    }

    setFavicon() {
        const favicon = document.querySelector('link[rel="icon"]') || 
                        document.querySelector('link[rel="shortcut icon"]');
        if (favicon && this.branding.visualIdentity.logo.favicon) {
            favicon.href = this.branding.visualIdentity.logo.favicon;
        }
    }

    addStructuredData(type, data) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.innerHTML = JSON.stringify(data);
        script.id = `structured-data-${type}`;
        document.head.appendChild(script);
    }

    // Métodos para tracking de eventos
    trackEvent(eventName, parameters = {}) {
        if (window.gtag) {
            window.gtag('event', eventName, parameters);
        }
        
        if (window.fbq) {
            window.fbq('track', eventName, parameters);
        }
    }

    trackPurchase(value, currency = 'BRL', items = []) {
        this.trackEvent('purchase', {
            transaction_id: Date.now().toString(),
            value: value,
            currency: currency,
            items: items
        });
    }

    trackAddToCart(itemName, value, currency = 'BRL') {
        this.trackEvent('add_to_cart', {
            currency: currency,
            value: value,
            items: [{
                item_name: itemName,
                price: value,
                quantity: 1
            }]
        });
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.seoBrandingManager = new SEOBrandingManager();
});

// Exportar para uso global
window.SEOBrandingManager = SEOBrandingManager;
