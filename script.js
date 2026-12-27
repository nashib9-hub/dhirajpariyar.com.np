document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = 'https://your-render-app.onrender.com/api';

    // ----------------------------------------------------
    // 1. Mobile Navigation Toggle
    // ----------------------------------------------------
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => navLinks.classList.toggle('active'));
    }

    // ----------------------------------------------------
    // 2. Active Link Highlighting on Click
    // ----------------------------------------------------
    const navItems = document.querySelectorAll('.nav-links a');
    navItems.forEach(item => {
        item.addEventListener('click', function () {
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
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
    let currentLang = 'en';

    if (langToggleBtn && langLabel) {
        langToggleBtn.addEventListener('click', () => {
            currentLang = currentLang === 'en' ? 'ne' : 'en';
            document.querySelectorAll('[data-en][data-ne]').forEach(el => {
                el.innerHTML = el.getAttribute(`data-${currentLang}`);
            });
            langLabel.textContent = currentLang === 'en' ? 'नेपाली' : 'English';
            updateToggleButtonsText();
            renderExtraItems();
        });
    }

    // ----------------------------------------------------
    // 4. Section Toggles ("See More / See Less")
    // ----------------------------------------------------
    function setupSectionToggle(btnId, containerId) {
        const btn = document.getElementById(btnId);
        const container = document.getElementById(containerId);
        if (!btn || !container) return;

        container.style.display = 'none';
        btn.addEventListener('click', () => {
            const btnSpan = btn.querySelector('span');
            const btnIcon = btn.querySelector('i');
            if (container.style.display === 'none' || container.style.display === '') {
                container.style.display = 'contents';
                if (btnSpan) {
                    btnSpan.setAttribute('data-en', 'See Less');
                    btnSpan.setAttribute('data-ne', 'कम देखाउनुहोस्');
                    btnSpan.textContent = currentLang === 'ne' ? 'कम देखाउनुहोस्' : 'See Less';
                }
                if (btnIcon) btnIcon.className = 'fa-solid fa-chevron-up';
            } else {
                container.style.display = 'none';
                if (btnSpan) {
                    btnSpan.setAttribute('data-en', 'See More');
                    btnSpan.setAttribute('data-ne', 'अझै हेर्नुहोस्');
                    btnSpan.textContent = currentLang === 'ne' ? 'अझै हेर्नुहोस्' : 'See More';
                }
                if (btnIcon) btnIcon.className = 'fa-solid fa-chevron-down';
            }
        });
    }

    function updateToggleButtonsText() {
        [
            { btnId: 'seeMoreAboutBtn', containerId: 'more-about' },
            { btnId: 'seeMoreLeadershipBtn', containerId: 'more-leadership' },
            { btnId: 'seeMoreFellowshipsBtn', containerId: 'more-fellowships' }
        ].forEach(item => {
            const btn = document.getElementById(item.btnId);
            const container = document.getElementById(item.containerId);
            if (btn && container) {
                const btnSpan = btn.querySelector('span');
                if (btnSpan) {
                    const open = container.style.display !== 'none' && container.style.display !== '';
                    btnSpan.textContent = open
                        ? (currentLang === 'ne' ? 'कम देखाउनुहोस्' : 'See Less')
                        : (currentLang === 'ne' ? 'अझै हेर्नुहोस्' : 'See More');
                }
            }
        });
    }

    setupSectionToggle('seeMoreAboutBtn', 'more-about');
    setupSectionToggle('seeMoreLeadershipBtn', 'more-leadership');
    setupSectionToggle('seeMoreFellowshipsBtn', 'more-fellowships');

    // ----------------------------------------------------
    // 5. Extra CRUD Items (Appended without removing HTML)
    // ----------------------------------------------------
    const extraStore = {
        home: [],
        about: [],
        leadership: [],
        fellowships: [],
        projects: [],
        casestudy: [],
        contact: []
    };

    let isAdmin = Boolean(sessionStorage.getItem('adminToken'));

    function escapeHTML(str = '') {
        return String(str)
            .replace(/&/g, '&')
            .replace(/</g, '<')
            .replace(/>/g, '>')
            .replace(/"/g, '"')
            .replace(/'/g, ''');
    }

    function extraActionsHTML(section, id) {
        if (!isAdmin) return '';
        return `
            <div class="card-admin-actions">
                <button class="btn-edit" type="button" onclick="window.openEditExtra('${section}', '${id}')">
                    <i class="fa-solid fa-pen"></i> Edit
                </button>
                <button class="btn-delete" type="button" onclick="window.deleteExtraItem('${section}', '${id}')">
                    <i class="fa-solid fa-trash"></i> Delete
                </button>
            </div>
        `;
    }

    function renderExtraItems() {
        ['about', 'leadership', 'fellowships'].forEach(section => {
            const el = document.getElementById(`${section}-extra`);
            if (!el) return;
            el.innerHTML = (extraStore[section] || []).map(item => {
                const title = currentLang === 'ne' ? item.title_ne : item.title_en;
                const desc = currentLang === 'ne' ? item.description_ne : item.description_en;
                return `
                    <div class="activity-card">
                        ${item.imageUrl ? `<img src="${escapeHTML(item.imageUrl)}" alt="${escapeHTML(title)}">` : ''}
                        <div class="activity-content">
                            <h4>${escapeHTML(title || '')}</h4>
                            <p>${escapeHTML(desc || '')}</p>
                            ${item.link ? `<a href="${escapeHTML(item.link)}" target="_blank" rel="noopener noreferrer" class="news-btn"><i class="fa-solid fa-link"></i> Link</a>` : ''}
                        </div>
                        ${extraActionsHTML(section, item._id)}
                    </div>
                `;
            }).join('');
        });

        const projEl = document.getElementById('projects-extra');
        if (projEl) {
            projEl.innerHTML = (extraStore.projects || []).map(item => {
                const title = currentLang === 'ne' ? item.title_ne : item.title_en;
                const desc = currentLang === 'ne' ? item.description_ne : item.description_en;
                const icon = item.extra?.icon || 'fa-solid fa-briefcase';
                return `
                    <div class="dash-card">
                        <i class="${escapeHTML(icon)}"></i>
                        <h3>${escapeHTML(title || '')}</h3>
                        <p>${escapeHTML(desc || '')}</p>
                        ${extraActionsHTML('projects', item._id)}
                    </div>
                `;
            }).join('');
        }

        ['casestudy', 'contact', 'home'].forEach(section => {
            const el = document.getElementById(`${section}-extra`);
            if (!el) return;
            el.innerHTML = (extraStore[section] || []).map(item => {
                const title = currentLang === 'ne' ? item.title_ne : item.title_en;
                const desc = currentLang === 'ne' ? item.description_ne : item.description_en;
                return `
                    <div class="case-study-card">
                        <h3>${escapeHTML(title || '')}</h3>
                        <p>${escapeHTML(desc || '')}</p>
                        ${item.sub_en ? `<p><strong>Impact:</strong> ${escapeHTML(item.sub_en)}</p>` : ''}
                        ${extraActionsHTML(section, item._id)}
                    </div>
                `;
            }).join('');
        });
    }

    async function loadExtraItems() {
        await Promise.all(Object.keys(extraStore).map(async section => {
            try {
                const res = await fetch(`${API_BASE}/items/${section}`);
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data)) extraStore[section] = data;
                }
            } catch {
                // Keep static HTML intact when backend is unreachable
            }
        }));
        renderExtraItems();
    }

    // ----------------------------------------------------
    // 6. Hidden Auth Trigger & Login Modal
    // ----------------------------------------------------
    const hiddenTrigger = document.getElementById('hidden-admin-trigger');
    const loginModal = document.getElementById('admin-login-modal');
    const loginForm = document.getElementById('admin-login-form');
    const loginError = document.getElementById('login-error');
    const adminToolbar = document.getElementById('admin-toolbar');
    const unreadBadge = document.getElementById('unread-badge');

    async function fetchAdminMessages() {
        const token = sessionStorage.getItem('adminToken');
        if (!token) return [];
        const res = await fetch(`${API_BASE}/messages`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return [];
        return res.json();
    }

    async function refreshUnreadBadge() {
        if (!isAdmin || !unreadBadge) return;
        try {
            const msgs = await fetchAdminMessages();
            unreadBadge.textContent = String(msgs.length);
        } catch {
            // Keep existing count when offline
        }
    }

    function updateAdminUI() {
        if (adminToolbar) adminToolbar.style.display = isAdmin ? 'flex' : 'none';
        document.querySelectorAll('.admin-add-btn').forEach(btn => {
            btn.style.display = isAdmin ? 'inline-flex' : 'none';
        });
        renderExtraItems();
        if (isAdmin) refreshUnreadBadge();
    }

    if (hiddenTrigger && loginModal) {
        hiddenTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (loginError) loginError.textContent = '';
            loginModal.style.display = 'flex';
            const idInput = document.getElementById('admin-id');
            if (idInput) idInput.focus();
        });
    }

    const adminLoginClose = document.getElementById('admin-login-close');
    if (adminLoginClose && loginModal) {
        adminLoginClose.addEventListener('click', () => {
            loginModal.style.display = 'none';
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = (document.getElementById('admin-id')?.value || '').trim();
            const password = document.getElementById('admin-password')?.value || '';
            if (!id || !password) {
                if (loginError) loginError.textContent = 'Please enter both Admin ID and Password.';
                return;
            }
            try {
                const res = await fetch(`${API_BASE}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id, password })
                });
                const data = await res.json().catch(() => ({}));
                if (res.ok && data.token) {
                    sessionStorage.setItem('adminToken', data.token);
                    isAdmin = true;
                    loginModal.style.display = 'none';
                    loginForm.reset();
                    updateAdminUI();
                } else if (loginError) {
                    loginError.textContent = data.message || 'Invalid Admin ID or Password.';
                }
            } catch {
                if (loginError) loginError.textContent = 'Unable to reach Render backend.';
            }
        });
    }

    const adminLogoutBtn = document.getElementById('admin-logout-btn');
    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('adminToken');
            isAdmin = false;
            updateAdminUI();
        });
    }

    // ----------------------------------------------------
    // 7. CRUD Modal Logic
    // ----------------------------------------------------
    const crudModal = document.getElementById('crud-modal');
    const crudForm = document.getElementById('crud-form');

    document.querySelectorAll('.admin-add-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            crudForm.reset();
            document.getElementById('crud-id').value = '';
            document.getElementById('crud-section').value = btn.getAttribute('data-section');
            document.getElementById('crud-modal-title').textContent = `Add Item (${btn.getAttribute('data-section')})`;
            crudModal.style.display = 'flex';
        });
    });

    window.openEditExtra = (section, id) => {
        const item = (extraStore[section] || []).find(x => x._id === id);
        if (!item) return;
        document.getElementById('crud-id').value = item._id;
        document.getElementById('crud-section').value = section;
        document.getElementById('crud-modal-title').textContent = `Edit Item (${section})`;
        document.getElementById('crud-title-en').value = item.title_en || '';
        document.getElementById('crud-title-ne').value = item.title_ne || '';
        document.getElementById('crud-desc-en').value = item.description_en || '';
        document.getElementById('crud-desc-ne').value = item.description_ne || '';
        document.getElementById('crud-image').value = item.imageUrl || '';
        document.getElementById('crud-link').value = item.link || '';
        document.getElementById('crud-icon').value = item.extra?.icon || '';
        document.getElementById('crud-sub-en').value = item.sub_en || '';
        crudModal.style.display = 'flex';
    };

    const crudModalClose = document.getElementById('crud-modal-close');
    if (crudModalClose && crudModal) {
        crudModalClose.addEventListener('click', () => {
            crudModal.style.display = 'none';
        });
    }

    if (crudForm) {
        crudForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const token = sessionStorage.getItem('adminToken');
            const id = document.getElementById('crud-id').value;
            const section = document.getElementById('crud-section').value;
            const payload = {
                section,
                title_en: document.getElementById('crud-title-en').value.trim(),
                title_ne: document.getElementById('crud-title-ne').value.trim(),
                description_en: document.getElementById('crud-desc-en').value.trim(),
                description_ne: document.getElementById('crud-desc-ne').value.trim(),
                imageUrl: document.getElementById('crud-image').value.trim(),
                link: document.getElementById('crud-link').value.trim(),
                sub_en: document.getElementById('crud-sub-en').value.trim(),
                extra: { icon: document.getElementById('crud-icon').value.trim() }
            };

            const url = id ? `${API_BASE}/items/${id}` : `${API_BASE}/items`;
            const method = id ? 'PUT' : 'POST';
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                const saved = await res.json();
                if (id) {
                    const idx = extraStore[section].findIndex(x => x._id === id);
                    if (idx !== -1) extraStore[section][idx] = saved;
                } else {
                    extraStore[section].push(saved);
                }
                crudModal.style.display = 'none';
                renderExtraItems();
            }
        });
    }

    window.deleteExtraItem = async (section, id) => {
        if (!confirm('Delete this added item?')) return;
        const token = sessionStorage.getItem('adminToken');
        const res = await fetch(`${API_BASE}/items/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
            extraStore[section] = extraStore[section].filter(x => x._id !== id);
            renderExtraItems();
        }
    };

    // ----------------------------------------------------
    // 8. Public Visitor Message Form
    // ----------------------------------------------------
    const visitorForm = document.getElementById('visitor-message-form');
    const visitorStatus = document.getElementById('visitor-form-status');
    if (visitorForm) {
        visitorForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                name: document.getElementById('visitor-name').value.trim(),
                email: document.getElementById('visitor-email').value.trim(),
                message: document.getElementById('visitor-message').value.trim()
            };
            try {
                const res = await fetch(`${API_BASE}/messages`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                if (res.ok) {
                    visitorForm.reset();
                    visitorStatus.style.color = '#16a34a';
                    visitorStatus.textContent = currentLang === 'ne' ? 'सन्देश सफलतापूर्वक पठाइयो।' : 'Message sent successfully.';
                    if (isAdmin) refreshUnreadBadge();
                } else {
                    visitorStatus.style.color = '#dc2626';
                    visitorStatus.textContent = currentLang === 'ne' ? 'सन्देश पठाउन सकिएन।' : 'Could not send message.';
                }
            } catch {
                visitorStatus.style.color = '#dc2626';
                visitorStatus.textContent = 'Network error while sending message.';
            }
        });
    }

    // ----------------------------------------------------
    // 9. Admin Messages Inbox Modal
    // ----------------------------------------------------
    const messagesModal = document.getElementById('messages-modal');
    const messagesBtn = document.getElementById('admin-messages-btn');
    const messagesList = document.getElementById('messages-list');

    function renderMessagesModal(msgs) {
        if (!messagesList) return;
        if (!msgs.length) {
            messagesList.innerHTML = '<p class="modal-subtitle">No visitor messages yet.</p>';
            return;
        }
        messagesList.innerHTML = msgs.map(msg => `
            <div class="message-item">
                <div class="message-meta">
                    <strong>${escapeHTML(msg.name)}</strong>
                    <span>${escapeHTML(msg.email)}</span>
                    <span>${escapeHTML(msg.createdAt ? new Date(msg.createdAt).toLocaleString() : '')}</span>
                </div>
                <p class="message-body">${escapeHTML(msg.message)}</p>
                <button class="btn-delete" type="button" onclick="window.deleteVisitorMessage('${msg._id}')">
                    <i class="fa-solid fa-trash"></i> Delete
                </button>
            </div>
        `).join('');
    }

    if (messagesBtn && messagesModal) {
        messagesBtn.addEventListener('click', async () => {
            messagesModal.style.display = 'flex';
            messagesList.innerHTML = '<p class="modal-subtitle">Loading messages...</p>';
            const msgs = await fetchAdminMessages();
            if (unreadBadge) unreadBadge.textContent = String(msgs.length);
            renderMessagesModal(msgs);
        });
    }

    const messagesModalClose = document.getElementById('messages-modal-close');
    if (messagesModalClose && messagesModal) {
        messagesModalClose.addEventListener('click', () => {
            messagesModal.style.display = 'none';
        });
    }

    window.deleteVisitorMessage = async (id) => {
        if (!confirm('Delete this visitor message?')) return;
        const token = sessionStorage.getItem('adminToken');
        const res = await fetch(`${API_BASE}/messages/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
            const msgs = await fetchAdminMessages();
            if (unreadBadge) unreadBadge.textContent = String(msgs.length);
            renderMessagesModal(msgs);
        }
    };

    loadExtraItems().then(updateAdminUI);
});