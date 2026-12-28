(function () {
    const API_BASE = 'https://dhirajbackend.onrender.com/api';

    // ----------------------------------------------------
    // 1. Language Switcher (Registered immediately)
    // ----------------------------------------------------
    let currentLang = 'en';
    try {
        const saved = window.localStorage.getItem('siteLang') || window.sessionStorage.getItem('siteLang');
        if (saved === 'en' || saved === 'ne') currentLang = saved;
    } catch {
        // Ignore storage restrictions
    }

    let renderExtraItemsFn = () => {};
    let updateToggleButtonsTextFn = () => {};

    function applyLanguage(lang) {
        currentLang = lang === 'ne' ? 'ne' : 'en';
        document.documentElement.lang = currentLang;
        document.documentElement.setAttribute('data-lang', currentLang);
        document.title = currentLang === 'ne'
            ? 'धिरज परियार - पोर्टफोलियो तथा ड्यासबोर्ड'
            : 'Dhiraj Pariyar - Portfolio & Dashboard';

        try {
            window.localStorage.setItem('siteLang', currentLang);
            window.sessionStorage.setItem('siteLang', currentLang);
        } catch {
            // Ignore storage restrictions
        }

        document.querySelectorAll('[data-en], [data-ne]').forEach(el => {
            if (el.id === 'lang-label') return;
            const nextVal = el.getAttribute(currentLang === 'ne' ? 'data-ne' : 'data-en');
            if (nextVal !== null) el.textContent = nextVal;
        });

        const labelEl = document.getElementById('lang-label');
        if (labelEl) {
            labelEl.textContent = currentLang === 'en' ? 'नेपाली' : 'English';
        }

        updateToggleButtonsTextFn();
        renderExtraItemsFn();
    }

    window.setSiteLanguage = applyLanguage;
    window.toggleSiteLanguage = () => applyLanguage(currentLang === 'en' ? 'ne' : 'en');

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('#lang-toggle-btn');
        if (!btn) return;
        e.preventDefault();
        window.toggleSiteLanguage();
    });

    // ----------------------------------------------------
    // 2. DOM-Dependent UI & Navigation
    // ----------------------------------------------------
    document.addEventListener('DOMContentLoaded', () => {
        const hamburger = document.querySelector('.hamburger');
        const navLinks = document.querySelector('.nav-links');
        const navbar = document.querySelector('.navbar');
        const adminToolbar = document.getElementById('admin-toolbar');
        const adminToolbarLabel = document.getElementById('admin-toolbar-label');

        function syncScrollOffset() {
            const navHeight = navbar ? navbar.getBoundingClientRect().height : 70;
            const toolbarHeight = (adminToolbar && adminToolbar.style.display !== 'none')
                ? adminToolbar.getBoundingClientRect().height
                : 0;
            const offset = Math.ceil(navHeight + toolbarHeight + 16);
            document.documentElement.style.setProperty('--header-offset', `${offset}px`);
            return offset;
        }

        if (hamburger && navLinks) {
            hamburger.addEventListener('click', () => navLinks.classList.toggle('active'));
        }

        const navItems = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
        const sections = Array.from(document.querySelectorAll('section.content-section[id]'));
        let lockedSectionId = null;
        let scrollUnlockTimer = null;

        function setActiveSection(sectionId) {
            const cleanId = String(sectionId || 'home').replace(/^#/, '');
            navItems.forEach(nav => {
                const target = (nav.getAttribute('data-section') || nav.getAttribute('href') || '').replace(/^#/, '');
                const isMatch = target === cleanId;
                nav.classList.toggle('active', isMatch);
                if (isMatch) {
                    nav.setAttribute('aria-current', 'page');
                } else {
                    nav.removeAttribute('aria-current');
                }
            });
        }

        function scrollToSection(cleanId) {
            const targetEl = document.getElementById(cleanId);
            if (!targetEl) return;

            lockedSectionId = cleanId;
            setActiveSection(cleanId);

            const offset = syncScrollOffset();
            const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;

            window.scrollTo({
                top: Math.max(0, top),
                behavior: 'smooth'
            });

            try {
                history.replaceState(null, '', `#${cleanId}`);
            } catch {
                // Ignore SecurityError on file:// origins
            }

            clearTimeout(scrollUnlockTimer);
            scrollUnlockTimer = setTimeout(() => {
                lockedSectionId = null;
                updateActiveOnScroll();
            }, 900);
        }

        navItems.forEach(item => {
            item.addEventListener('click', function (e) {
                const cleanId = (this.getAttribute('href') || '').replace(/^#/, '');
                if (!cleanId || !document.getElementById(cleanId)) return;

                e.preventDefault();
                scrollToSection(cleanId);

                if (navLinks && navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                }
            });
        });

        function updateActiveOnScroll() {
            if (!sections.length) return;
            if (lockedSectionId) {
                setActiveSection(lockedSectionId);
                return;
            }

            const offset = syncScrollOffset();
            const scrollY = window.scrollY;
            const viewportBottom = scrollY + window.innerHeight;
            const docHeight = document.documentElement.scrollHeight;

            if (viewportBottom >= docHeight - 24) {
                setActiveSection(sections[sections.length - 1].id);
                return;
            }

            const anchorY = offset + Math.min(180, window.innerHeight * 0.25);
            let activeSec = sections[0];

            for (const sec of sections) {
                if (sec.getBoundingClientRect().top <= anchorY) {
                    activeSec = sec;
                }
            }
            setActiveSection(activeSec.id);
        }

        window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
        window.addEventListener('resize', () => {
            syncScrollOffset();
            updateActiveOnScroll();
        });
        syncScrollOffset();

        // Section Toggles ("See More / See Less")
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

        updateToggleButtonsTextFn = () => {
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
        };

        setupSectionToggle('seeMoreAboutBtn', 'more-about');
        setupSectionToggle('seeMoreLeadershipBtn', 'more-leadership');
        setupSectionToggle('seeMoreFellowshipsBtn', 'more-fellowships');

        // Section-Specific Form Configuration
        const SECTION_FORM_CONFIG = {
            home: {
                addLabel: 'Add Home Note',
                editLabel: 'Edit Home Note',
                titleEn: 'Note Heading (English)',
                titleNe: 'नोट शीर्षक (नेपाली)',
                descEn: 'Profile / Note Content (English)',
                descNe: 'विवरण (नेपाली)'
            },
            about: {
                addLabel: 'Add Activity',
                editLabel: 'Edit Activity',
                titleEn: 'Activity Title (English)',
                titleNe: 'क्रियाकलाप शीर्षक (नेपाली)',
                descEn: 'Activity Details (English)',
                descNe: 'क्रियाकलाप विवरण (नेपाली)'
            },
            leadership: {
                addLabel: 'Add Leadership Role',
                editLabel: 'Edit Leadership Role',
                titleEn: 'Role Title (English)',
                titleNe: 'पद / भूमिका (नेपाली)',
                descEn: 'Responsibility Summary (English)',
                descNe: 'जिम्मेवारी विवरण (नेपाली)'
            },
            fellowships: {
                addLabel: 'Add Fellowship',
                editLabel: 'Edit Fellowship',
                titleEn: 'Fellowship Title (English)',
                titleNe: 'फेलोसिप शीर्षक (नेपाली)',
                descEn: 'Program Summary (English)',
                descNe: 'कार्यक्रम विवरण (नेपाली)'
            },
            projects: {
                addLabel: 'Add Project',
                editLabel: 'Edit Project',
                titleEn: 'Project Name (English)',
                titleNe: 'परियोजना नाम (नेपाली)',
                descEn: 'Project Overview (English)',
                descNe: 'परियोजना विवरण (नेपाली)'
            },
            casestudy: {
                addLabel: 'Add Case Study',
                editLabel: 'Edit Case Study',
                titleEn: 'Case Study Title (English)',
                titleNe: 'केस अध्ययन शीर्षक (नेपाली)',
                descEn: 'Overview (English)',
                descNe: 'अवलोकन (नेपाली)'
            },
            contact: {
                addLabel: 'Add Contact Note',
                editLabel: 'Edit Contact Note',
                titleEn: 'Contact Label (English)',
                titleNe: 'सम्पर्क शीर्षक (नेपाली)',
                descEn: 'Contact Details (English)',
                descNe: 'सम्पर्क विवरण (नेपाली)'
            }
        };

        function applyCrudSectionFormat(section, isEdit = false) {
            const cfg = SECTION_FORM_CONFIG[section] || SECTION_FORM_CONFIG.about;
            const titleEl = document.getElementById('crud-modal-title');
            const badgeEl = document.getElementById('crud-section-badge');

            if (titleEl) titleEl.textContent = isEdit ? cfg.editLabel : cfg.addLabel;
            if (badgeEl) badgeEl.textContent = String(section || 'about').toUpperCase();

            const setLabelText = (id, text) => {
                const span = document.querySelector(`#${id} span`);
                if (span) span.textContent = text;
            };
            setLabelText('crud-title-en-label', cfg.titleEn);
            setLabelText('crud-title-ne-label', cfg.titleNe);
            setLabelText('crud-desc-en-label', cfg.descEn);
            setLabelText('crud-desc-ne-label', cfg.descNe);

            document.querySelectorAll('#crud-form [data-fields]').forEach(group => {
                const allowed = (group.getAttribute('data-fields') || '').split(/\s+/);
                const visible = allowed.includes('all') || allowed.includes(section);
                group.style.display = visible ? '' : 'none';
            });
        }

        // Extra CRUD Items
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

        function mediaHTML(item, title) {
            const parts = [];
            if (item.imageUrl) {
                parts.push(`<img src="${escapeHTML(item.imageUrl)}" alt="${escapeHTML(title || '')}">`);
            }
            if (item.videoUrl) {
                parts.push(`<video class="card-video" src="${escapeHTML(item.videoUrl)}" controls preload="metadata"></video>`);
            }
            return parts.join('');
        }

        renderExtraItemsFn = () => {
            ['about', 'leadership', 'fellowships'].forEach(section => {
                const el = document.getElementById(`${section}-extra`);
                if (!el) return;
                el.innerHTML = (extraStore[section] || []).map(item => {
                    const title = currentLang === 'ne' ? item.title_ne : item.title_en;
                    const caption = currentLang === 'ne' ? item.caption_ne : item.caption_en;
                    const desc = currentLang === 'ne' ? item.description_ne : item.description_en;
                    return `
                        <div class="activity-card">
                            ${mediaHTML(item, title)}
                            <div class="activity-content">
                                <h4>${escapeHTML(title || '')}</h4>
                                ${caption ? `<p class="card-caption-heading"><strong>${escapeHTML(caption)}</strong></p>` : ''}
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
                    const caption = currentLang === 'ne' ? item.caption_ne : item.caption_en;
                    const desc = currentLang === 'ne' ? item.description_ne : item.description_en;
                    const icon = item.extra?.icon || 'fa-solid fa-briefcase';
                    return `
                        <div class="dash-card">
                            ${mediaHTML(item, title)}
                            <i class="${escapeHTML(icon)}"></i>
                            <h3>${escapeHTML(title || '')}</h3>
                            ${caption ? `<p class="card-caption-heading"><strong>${escapeHTML(caption)}</strong></p>` : ''}
                            <p>${escapeHTML(desc || '')}</p>
                            ${item.link ? `<a href="${escapeHTML(item.link)}" target="_blank" rel="noopener noreferrer" class="news-btn"><i class="fa-solid fa-link"></i> Link</a>` : ''}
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
                    const caption = currentLang === 'ne' ? item.caption_ne : item.caption_en;
                    const desc = currentLang === 'ne' ? item.description_ne : item.description_en;
                    return `
                        <div class="case-study-card">
                            ${mediaHTML(item, title)}
                            <h3>${escapeHTML(title || '')}</h3>
                            ${caption ? `<p class="card-caption-heading"><strong>${escapeHTML(caption)}</strong></p>` : ''}
                            <p>${escapeHTML(desc || '')}</p>
                            ${item.sub_en ? `<p><strong>Impact:</strong> ${escapeHTML(item.sub_en)}</p>` : ''}
                            ${item.link ? `<a href="${escapeHTML(item.link)}" target="_blank" rel="noopener noreferrer" class="news-btn"><i class="fa-solid fa-link"></i> Link</a>` : ''}
                            ${extraActionsHTML(section, item._id)}
                        </div>
                    `;
                }).join('');
            });
        };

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
            renderExtraItemsFn();
        }

        // Hidden Auth Trigger & Login Modal
        const hiddenTrigger = document.getElementById('hidden-admin-trigger');
        const loginModal = document.getElementById('admin-login-modal');
        const loginForm = document.getElementById('admin-login-form');
        const loginError = document.getElementById('login-error');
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
            if (adminToolbarLabel) {
                const savedId = sessionStorage.getItem('adminId');
                adminToolbarLabel.textContent = isAdmin
                    ? (savedId ? `Admin Mode Active (${savedId})` : 'Admin Mode Active')
                    : 'Admin Mode Active';
            }
            document.querySelectorAll('.admin-add-btn').forEach(btn => {
                btn.style.display = isAdmin ? 'inline-flex' : 'none';
            });
            syncScrollOffset();
            renderExtraItemsFn();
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
                        sessionStorage.setItem('adminId', id);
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
                sessionStorage.removeItem('adminId');
                isAdmin = false;
                if (messagesModal) messagesModal.style.display = 'none';
                if (crudModal) crudModal.style.display = 'none';
                updateAdminUI();
            });
        }

        // CRUD Modal Logic
        const crudModal = document.getElementById('crud-modal');
        const crudForm = document.getElementById('crud-form');
        const crudStatus = document.getElementById('crud-status');

        async function uploadMediaFile(file, fieldName, token) {
            const formData = new FormData();
            formData.append(fieldName, file);
            const res = await fetch(`${API_BASE}/upload`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.url) {
                throw new Error(data.message || `${fieldName} upload failed.`);
            }
            return data.url;
        }

        document.querySelectorAll('.admin-add-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.getAttribute('data-section') || 'about';
                crudForm.reset();
                document.getElementById('crud-id').value = '';
                document.getElementById('crud-section').value = section;
                applyCrudSectionFormat(section, false);
                if (crudStatus) {
                    crudStatus.textContent = '';
                    crudStatus.style.color = '';
                }
                crudModal.style.display = 'flex';
            });
        });

        window.openEditExtra = (section, id) => {
            const item = (extraStore[section] || []).find(x => x._id === id);
            if (!item) return;
            document.getElementById('crud-id').value = item._id;
            document.getElementById('crud-section').value = section;
            applyCrudSectionFormat(section, true);
            document.getElementById('crud-title-en').value = item.title_en || '';
            document.getElementById('crud-title-ne').value = item.title_ne || '';
            document.getElementById('crud-caption-en').value = item.caption_en || '';
            document.getElementById('crud-caption-ne').value = item.caption_ne || '';
            document.getElementById('crud-desc-en').value = item.description_en || '';
            document.getElementById('crud-desc-ne').value = item.description_ne || '';
            document.getElementById('crud-image').value = item.imageUrl || '';
            document.getElementById('crud-video').value = item.videoUrl || '';
            const imageFileInput = document.getElementById('crud-image-file');
            const videoFileInput = document.getElementById('crud-video-file');
            if (imageFileInput) imageFileInput.value = '';
            if (videoFileInput) videoFileInput.value = '';
            document.getElementById('crud-link').value = item.link || '';
            document.getElementById('crud-icon').value = item.extra?.icon || '';
            document.getElementById('crud-sub-en').value = item.sub_en || '';
            if (crudStatus) {
                crudStatus.textContent = '';
                crudStatus.style.color = '';
            }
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
                if (!token) return;

                const id = document.getElementById('crud-id')?.value || '';
                const section = document.getElementById('crud-section')?.value || 'about';
                const imageFileInput = document.getElementById('crud-image-file');
                const videoFileInput = document.getElementById('crud-video-file');
                let imageUrl = document.getElementById('crud-image')?.value?.trim() || '';
                let videoUrl = document.getElementById('crud-video')?.value?.trim() || '';

                try {
                    if (imageFileInput && imageFileInput.files && imageFileInput.files[0]) {
                        if (crudStatus) {
                            crudStatus.style.color = '#0284c7';
                            crudStatus.textContent = 'Uploading image to Cloudinary...';
                        }
                        imageUrl = await uploadMediaFile(imageFileInput.files[0], 'image', token);
                        const imgInput = document.getElementById('crud-image');
                        if (imgInput) imgInput.value = imageUrl;
                    }

                    if (videoFileInput && videoFileInput.files && videoFileInput.files[0]) {
                        if (crudStatus) {
                            crudStatus.style.color = '#0284c7';
                            crudStatus.textContent = 'Uploading video to Cloudinary...';
                        }
                        videoUrl = await uploadMediaFile(videoFileInput.files[0], 'video', token);
                        const vidInput = document.getElementById('crud-video');
                        if (vidInput) vidInput.value = videoUrl;
                    }

                    const payload = {
                        section,
                        title_en: document.getElementById('crud-title-en')?.value?.trim() || '',
                        title_ne: document.getElementById('crud-title-ne')?.value?.trim() || '',
                        caption_en: document.getElementById('crud-caption-en')?.value?.trim() || '',
                        caption_ne: document.getElementById('crud-caption-ne')?.value?.trim() || '',
                        description_en: document.getElementById('crud-desc-en')?.value?.trim() || '',
                        description_ne: document.getElementById('crud-desc-ne')?.value?.trim() || '',
                        imageUrl,
                        videoUrl,
                        link: document.getElementById('crud-link')?.value?.trim() || '',
                        sub_en: document.getElementById('crud-sub-en')?.value?.trim() || '',
                        extra: { icon: document.getElementById('crud-icon')?.value?.trim() || '' }
                    };

                    const url = id ? `${API_BASE}/items/${id}` : `${API_BASE}/items`;
                    const method = id ? 'PUT' : 'POST';
                    const res = await fetch(url, {
                        method,
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                        body: JSON.stringify(payload)
                    });
                    const saved = await res.json().catch(() => ({}));
                    if (!res.ok) {
                        throw new Error(saved.message || 'Failed to save item.');
                    }

                    if (id) {
                        const idx = extraStore[section].findIndex(x => x._id === id);
                        if (idx !== -1) extraStore[section][idx] = saved;
                    } else {
                        extraStore[section].push(saved);
                    }
                    crudModal.style.display = 'none';
                    renderExtraItemsFn();
                } catch (err) {
                    if (crudStatus) {
                        crudStatus.style.color = '#dc2626';
                        crudStatus.textContent = err.message || 'Upload or save failed.';
                    }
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
                renderExtraItemsFn();
            }
        };

        // Public Visitor Message Form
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

        // Admin Messages Inbox Modal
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

        applyLanguage(currentLang);
        loadExtraItems().then(() => {
            updateAdminUI();
            updateActiveOnScroll();
        });
    });
})();
