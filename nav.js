const navTemplate = `
    <nav id="main-nav">
        <a href="index.html" class="nav-brand">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <span>Riskguard <span class="gold-text">Agent</span></span>
        </a>
        <div class="nav-links">
            <a href="index.html" class="nav-link" id="nav-chat">Chat Agent</a>
            <a href="upload.html" class="nav-link" id="nav-upload">Upload</a>
        </div>
        <button class="mobile-nav-toggle">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
        </button>
    </nav>
`;

document.addEventListener('DOMContentLoaded', () => {
    // Inject Nav
    document.body.insertAdjacentHTML('afterbegin', navTemplate);

    // Set Active Link
    const currentPath = window.location.pathname;
    const navLinks = {
        'index.html': 'nav-chat',
        'knowledge-base.html': 'nav-kb',
        'upload.html': 'nav-upload'
    };

    // Default to chat if path is / or empty
    const activeId = navLinks[currentPath.split('/').pop()] || (currentPath.endsWith('/') || currentPath === '' ? 'nav-chat' : null);
    if (activeId) {
        const activeLink = document.getElementById(activeId);
        if (activeLink) activeLink.classList.add('active');
    }

    // Scroll Effect
    const nav = document.getElementById('main-nav');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });

    // Mobile Toggle (basic alert for now as requested shell)
    document.querySelector('.mobile-nav-toggle').addEventListener('click', () => {
        alert('Mobile menu coming soon in Phase 7');
    });
});
