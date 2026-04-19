document.addEventListener('DOMContentLoaded', async () => {
    // Inject Header and Footer
    renderHeader();
    renderFooter();

    // Setup Mobile Menu
    setupMobileMenu();

    // Initial Scroll Reveal
    setTimeout(reveal, 100);
});

// Logic moved to direct script tags in HTML for better reliability

function setupMobileMenu() {
    const toggle = document.querySelector('.mobile-nav-toggle');
    const nav = document.querySelector('.nav-links');
    if (toggle && nav) {
        toggle.addEventListener('click', () => {
            nav.classList.toggle('show');
            toggle.innerHTML = nav.classList.contains('show') ? '✕' : '☰';
        });
    }
}

const reveal = () => {
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach(el => {
        const windowHeight = window.innerHeight;
        const elementTop = el.getBoundingClientRect().top;
        const elementVisible = 150;
        if (elementTop < windowHeight - elementVisible) {
            el.classList.add('active');
        }
    });
};

window.addEventListener('scroll', reveal);
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (header) {
        if (window.scrollY > 50) {
            header.style.padding = '10px 0';
            header.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
        } else {
            header.style.padding = '20px 0';
            header.style.boxShadow = 'none';
        }
    }
});

function renderHeader() {
    const headerHTML = `
        <header>
            <div class="container nav-container">
                <a href="index.html" class="logo">KEFALI<span>HAIR</span></a>
                <nav>
                    <div class="mobile-nav-toggle">☰</div>
                    <ul class="nav-links">
                        <li><a href="index.html">Home</a></li>
                        <li><a href="shop.html">Shop Wigs</a></li>
                        <li><a href="services.html">Services</a></li>
                        <li><a href="about.html">About</a></li>
                        <li><a href="contact.html">Contact</a></li>
                    </ul>
                </nav>
                <div class="header-socials">
                    <a href="https://www.tiktok.com/@kefalihair?_r=1&_t=ZS-95fCEfS48jE" target="_blank" title="TikTok"><i class="fa-brands fa-tiktok"></i></a>
                    <a href="https://www.instagram.com/kefalihair?igsh=MXgwN21nMWY2dHdnaA==" target="_blank" title="Instagram"><i class="fa-brands fa-instagram"></i></a>
                    <a href="https://www.snapchat.com/add/kefalihair?share_id=14Z6sKOLoSg&locale=en-US" target="_blank" title="Snapchat"><i class="fa-brands fa-snapchat"></i></a>
                </div>
            </div>
        </header>
    `;
    document.body.insertAdjacentHTML('afterbegin', headerHTML);
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(link => {
        if (link.getAttribute('href') === currentPath) link.classList.add('active');
    });
}

function renderFooter() {
    const footerHTML = `
        <footer>
            <div class="container">
                <div class="footer-grid">
                    <div class="footer-brand">
                        <a href="index.html" class="logo">KEFALI<span>HAIR</span></a>
                        <p>Premium Luxury Raw Donor Human Hair. Sourced Globally, Customized Perfectly. Kampala's finest hair destination.</p>
                    </div>
                    <div class="footer-links">
                        <h4>Quick Links</h4>
                        <ul>
                            <li><a href="shop.html">Shop All Wigs</a></li>
                            <li><a href="services.html">Our Services</a></li>
                            <li><a href="about.html">About Us</a></li>
                            <li><a href="contact.html">Contact & Location</a></li>
                        </ul>
                    </div>
                    <div class="footer-links">
                        <h4>Contact Us</h4>
                        <ul>
                            <li>Call: 0759439246</li>
                            <li>WhatsApp: 0781188323</li>
                            <li>New Pioneer Mall, Shop PG 49</li>
                            <li>Kampala, Uganda</li>
                        </ul>
                    </div>
                    <div class="footer-links footer-social-section">
                        <h4>Connect With Us</h4>
                        <div class="footer-socials">
                            <a href="https://www.tiktok.com/@kefalihair?_r=1&_t=ZS-95fCEfS48jE" target="_blank" title="TikTok"><i class="fa-brands fa-tiktok"></i></a>
                            <a href="https://www.instagram.com/kefalihair?igsh=MXgwN21nMWY2dHdnaA==" target="_blank" title="Instagram"><i class="fa-brands fa-instagram"></i></a>
                            <a href="https://www.snapchat.com/add/kefalihair?share_id=14Z6sKOLoSg&locale=en-US" target="_blank" title="Snapchat"><i class="fa-brands fa-snapchat"></i></a>
                        </div>
                    </div>
                </div>
                <div class="footer-bottom">
                    <p>&copy; 2026 KefaliHair Luxury Raw Donor Hair. All Rights Reserved.</p>
                </div>
            </div>
        </footer>
    `;
    document.body.insertAdjacentHTML('beforeend', footerHTML);
}

// Global Helpers
function getWhatsAppLink(productName = '', price = 0) {
    const phone = '256781188323';
    let message = '';
    
    if (productName) {
        // Detailed message for specific products
        message = `Hello KefaliHair! 🌟 I am interested in ordering: \n🛍️ *${productName}*\n💰 *Price:* UGX ${price.toLocaleString()}\n\nIs this available?`;
    } else {
        // General inquiry message
        message = "Hello KefaliHair! 🌟 I'm interested in your luxury hair services and would like to make an inquiry.";
    }
    
    // Using api.whatsapp.com for maximum compatibility across all browsers and devices
    return `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
}

// Data Fetching Logic (Supabase)
async function fetchProducts() {
    try {
        if (!window.supabaseClient) return [];
        const { data, error } = await window.supabaseClient
            .from('products')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    } catch (e) {
        console.error('Error fetching products:', e);
        return [];
    }
}

async function fetchHomeVideos() {
    try {
        if (!window.supabaseClient) return [];
        const { data, error } = await window.supabaseClient
            .from('videos')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    } catch (e) {
        console.error('Error fetching videos:', e);
        return [];
    }
}
