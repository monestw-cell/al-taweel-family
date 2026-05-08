// Google Fonts - Mirza: خط فارسي خطاطي أصيل
const loadFonts = () => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Mirza:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;700&display=swap';
    document.head.appendChild(link);
};
loadFonts();

// Shared Header Component
const renderHeader = () => {
    const headerHTML = `
        <div class="top-bar">
            <div class="top-bar-inner">
                <div class="top-bar-right">
                    <a href="index.html" class="logo-brand">
                        <img src="images/logo.png" alt="شعار عائلة الطويل" class="logo-img-main">
                        <div class="logo-text-block">
                            <span class="logo-site-name">موقع عائلة الطويل</span>
                            <span class="logo-tagline">عائلة جذورها ثابتة … ومجدها ممتد</span>
                        </div>
                    </a>
                </div>
                <div class="top-bar-center">
                    <div class="top-info-row">
                        <span class="top-clock" id="live-clock">&#128336;</span>
                        &nbsp;|&nbsp;
                        <span class="top-date" id="live-date"></span>
                    </div>
                    <div class="top-search">
                        <input type="text" placeholder="... ابحث هنا" id="site-search-input" onkeydown="if(event.key==='Enter') doSearch()">
                        <button onclick="doSearch()">🔍</button>
                    </div>
                </div>
                <div class="top-bar-left">
                    <a href="contact.html" class="top-contact-link">📞 تواصل معنا</a>
                    <a href="#" id="theme-toggle" title="تغيير المظهر" class="top-theme-btn">🌙</a>
                    <a href="login.html" class="top-login-btn">تسجيل دخول</a>
                </div>
            </div>
        </div>
        <nav class="main-nav">
            <div class="main-nav-inner">
                <a href="index.html"><span>🏠</span> الرئيسية</a>
                <a href="news.html"><span>📰</span> أخبار العائلة</a>
                <a href="family-tree.html"><span>🌳</span> شجرة العائلة</a>
                <a href="directory.html"><span>👥</span> دليل العائلة</a>
                <a href="about.html"><span>📖</span> عن العائلة</a>
                <a href="gallery.html"><span>🖼️</span> ألبوم الصور</a>
                <a href="contact.html"><span>📞</span> اتصل بنا</a>
            </div>
        </nav>
    `;
    document.body.insertAdjacentHTML('afterbegin', headerHTML);

    // Active link highlighting
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.main-nav a').forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

    // Mobile menu toggle (hamburger for mobile)
    const mainNav = document.querySelector('.main-nav-inner');
    const topBar = document.querySelector('.top-bar');
    
    // Live Clock & Date
    const updateClock = () => {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('ar-SA', {hour:'2-digit', minute:'2-digit', second:'2-digit', hour12: false});
        const dateStr = now.toLocaleDateString('ar-SA', {weekday:'long', year:'numeric', month:'long', day:'numeric'});
        const el = document.getElementById('live-clock');
        const el2 = document.getElementById('live-date');
        if(el) el.textContent = '🕐 ' + timeStr;
        if(el2) el2.textContent = dateStr;
    };
    updateClock();
    setInterval(updateClock, 1000);
};

window.doSearch = () => {
    const q = document.getElementById('site-search-input').value;
    if(q.trim()) window.location.href = `directory.html?search=${encodeURIComponent(q)}`;
};

// Shared Footer Component
const renderFooter = () => {
    const footerHTML = `
        <footer>
            <div class="footer-content">
                <p>&copy; ${new Date().getFullYear()} موقع عائلة الطويل. جميع الحقوق محفوظة.</p>
                <div style="margin-top: 10px;">
                    <a href="#" style="margin: 0 10px;">تويتر</a>
                    <a href="#" style="margin: 0 10px;">انستجرام</a>
                    <a href="#" style="margin: 0 10px;">فيسبوك</a>
                </div>
            </div>
        </footer>
    `;
    document.body.insertAdjacentHTML('beforeend', footerHTML);
};

// Global Modal Component
const initModal = () => {
    const modalHTML = `
        <div class="modal-overlay" id="global-modal">
            <div class="modal-content">
                <span class="modal-close" onclick="closeModal()">&times;</span>
                <h3 class="modal-title" id="modal-title"></h3>
                <div class="modal-body" id="modal-body"></div>
            </div>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    document.getElementById('global-modal').addEventListener('click', (e) => {
        if(e.target.id === 'global-modal') closeModal();
    });
};

window.openModal = (title, bodyHTML) => {
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    document.getElementById('global-modal').classList.add('active');
};

window.closeModal = () => {
    document.getElementById('global-modal').classList.remove('active');
};

// Theme Toggle Logic
const initTheme = () => {
    const toggleBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    if (currentTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if(toggleBtn) toggleBtn.innerText = '☀️';
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            let theme = document.documentElement.getAttribute('data-theme');
            if (theme === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                toggleBtn.innerText = '🌙';
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                toggleBtn.innerText = '☀️';
            }
        });
    }
};

// Initialize shared components when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
    initModal();
    initTheme();
});
