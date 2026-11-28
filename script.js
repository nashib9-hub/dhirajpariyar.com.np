document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // 1. Mobile Navigation Toggle
    // ----------------------------------------------------
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // ----------------------------------------------------
    // 2. Active Link Highlighting on Click
    // ----------------------------------------------------
    const navItems = document.querySelectorAll('.nav-links a');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
            
            // Close mobile menu on click if open
            if (navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
            }
        });
    });

    // ----------------------------------------------------
    // 3. Language Switcher (English <-> Nepali)
    // ----------------------------------------------------
    const langToggleBtn = document.getElementById('lang-toggle-btn');
    const langLabel = document.getElementById('lang-label');

    let currentLang = 'en'; // Default language state

    if (langToggleBtn && langLabel) {
        langToggleBtn.addEventListener('click', () => {
            // Switch language state
            currentLang = currentLang === 'en' ? 'ne' : 'en';

            // Update all elements containing data-en and data-ne attributes (using innerHTML for tags/entities)
            const translatableElements = document.querySelectorAll('[data-en][data-ne]');
            translatableElements.forEach(el => {
                el.innerHTML = el.getAttribute(`data-${currentLang}`);
            });

            // Update the language button text label
            langLabel.textContent = currentLang === 'en' ? 'नेपाली' : 'English';

            // Update active See More / See Less button texts based on current language
            updateToggleButtonsText();
        });
    }

    // ----------------------------------------------------
    // 4. Section Toggles ("See More / See Less" for Subsections)
    // ----------------------------------------------------
    function setupSectionToggle(btnId, containerId) {
        const btn = document.getElementById(btnId);
        const container = document.getElementById(containerId);

        if (!btn || !container) return;

        // Ensure hidden state on load
        container.style.display = 'none';

        btn.addEventListener('click', () => {
            const btnSpan = btn.querySelector('span');
            const btnIcon = btn.querySelector('i');

            if (container.style.display === 'none' || container.style.display === '') {
                container.style.display = 'contents'; // Preserves CSS Grid layout

                if (btnSpan) {
                    btnSpan.setAttribute('data-en', 'See Less');
                    btnSpan.setAttribute('data-ne', 'कम देखाउनुहोस्');
                    btnSpan.textContent = currentLang === 'ne' ? 'कम देखाउनुहोस्' : 'See Less';
                }

                if (btnIcon) {
                    btnIcon.className = 'fa-solid fa-chevron-up';
                }
            } else {
                container.style.display = 'none';

                if (btnSpan) {
                    btnSpan.setAttribute('data-en', 'See More');
                    btnSpan.setAttribute('data-ne', 'अझै हेर्नुहोस्');
                    btnSpan.textContent = currentLang === 'ne' ? 'अझै हेर्नुहोस्' : 'See More';
                }

                if (btnIcon) {
                    btnIcon.className = 'fa-solid fa-chevron-down';
                }
            }
        });
    }

    // Helper to update toggle button texts when language changes
    function updateToggleButtonsText() {
        const toggles = [
            { btnId: 'seeMoreAboutBtn', containerId: 'more-about' },
            { btnId: 'seeMoreLeadershipBtn', containerId: 'more-leadership' },
            { btnId: 'seeMoreFellowshipsBtn', containerId: 'more-fellowships' }
        ];

        toggles.forEach(item => {
            const btn = document.getElementById(item.btnId);
            const container = document.getElementById(item.containerId);
            if (btn && container) {
                const btnSpan = btn.querySelector('span');
                if (btnSpan && container.style.display !== 'none' && container.style.display !== '') {
                    btnSpan.textContent = currentLang === 'ne' ? 'कम देखाउनुहोस्' : 'See Less';
                } else if (btnSpan) {
                    btnSpan.textContent = currentLang === 'ne' ? 'अझै हेर्नुहोस्' : 'See More';
                }
            }
        });
    }

    // Initialize all three section toggles
    setupSectionToggle('seeMoreAboutBtn', 'more-about');
    setupSectionToggle('seeMoreLeadershipBtn', 'more-leadership');
    setupSectionToggle('seeMoreFellowshipsBtn', 'more-fellowships');

    console.log("Dashboard UI & Language Switcher Loaded Successfully for Dhiraj Pariyar!");
});