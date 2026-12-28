(function () {
    const API_BASE = 'https://dhirajbackend.onrender.com/api';

    let currentLang = 'en';
    try {
        const saved = window.localStorage.getItem('siteLang') || window.sessionStorage.getItem('siteLang');
        if (saved === 'en' || saved === 'ne') currentLang = saved;
    } catch {
        // Ignore storage restrictions
    }

    let renderExtraItemsFn = () => {};
    let renderProfileFn = () => {};
    let syncStaticCardsFn = () => {};
    let updateToggleButtonsTextFn = () => {};

    const DEFAULT_INFO_FIELDS = [
        { key: 'name', icon: 'fa-solid fa-id-card', label_en: 'Name:', label_ne: 'नाम:', value_en: 'Dhiraj Pariyar', value_ne: 'धिरज परियार', isHeader: true },
        { key: 'role', icon: 'fa-solid fa-briefcase', label_en: 'Role:', label_ne: 'भूमिका:', value_en: 'Legal Scholar & Youth Advocate', value_ne: 'कानुनी अध्येता तथा युवा अभियन्ता', isRole: true },
        { key: 'education', icon: 'fa-solid fa-graduation-cap', label_en: 'Education:', label_ne: 'शिक्षा:', value_en: 'BA.LLB, Gandaki University', value_ne: 'बी.ए.एल.एल.बी., गण्डकी विश्वविद्यालय' },
        { key: 'plus2', icon: 'fa-solid fa-school', label_en: '+2 NEB (Law):', label_ne: '+२ एनइबी (कानुन):', value_en: 'Karunanidhi Education Foundation', value_ne: 'करुणानिधि एजुकेसन फाउन्डेसन' },
        { key: 'see', icon: 'fa-solid fa-school-flag', label_en: 'SEE:', label_ne: 'एस.इ.इ.:', value_en: 'Janata Secondary School', value_ne: 'जनता माध्यमिक विद्यालय' },
        { key: 'hometown', icon: 'fa-solid fa-house-chimney', label_en: 'Home Town:', label_ne: 'स्थायी ठेगाना:', value_en: 'Putalibazar 5, Syangja, Gandaki Pradesh', value_ne: 'पुतलीबजार ५, स्याङ्जा, गण्डकी प्रदेश' },
        { key: 'address', icon: 'fa-solid fa-location-dot', label_en: 'Temporary Address:', label_ne: 'अस्थायी ठेगाना:', value_en: 'Pokhara, Kaski, Gandaki Pradesh', value_ne: 'पोखरा, कास्की, गण्डकी प्रदेश' },
        { key: 'contact', icon: 'fa-solid fa-phone', label_en: 'Contact:', label_ne: 'सम्पर्क:', value_en: '+977-9766598159', value_ne: '+९७७-९७६६५९८१५९' }
    ];

    const DEFAULT_PROFILE = {
        email: 'dhiraj.pariyar@gmail.com',
        photoUrl: 'dhiraj.jpg',
        infoFields: DEFAULT_INFO_FIELDS,
        cardOverrides: {},
        hiddenKeys: []
    };

    let profileState = {
        ...DEFAULT_PROFILE,
        infoFields: DEFAULT_INFO_FIELDS.map(f => ({ ...f })),
        cardOverrides: {},
        hiddenKeys: []
    };

    const staticCardSnapshots = new Map();

       function escapeHTML(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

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
        renderProfileFn();
        renderExtraItemsFn();
        syncStaticCardsFn();
    }

    window.setSiteLanguage = applyLanguage;
    window.toggleSiteLanguage = () => applyLanguage(currentLang === 'en' ? 'ne' : 'en');

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('#lang-toggle-btn');
        if (!btn) return;
        e.preventDefault();
        window.toggleSiteLanguage();
    });

    document.addEventListener('DOMContentLoaded', () => {
        const hamburger = document.querySelector('.hamburger');
        const navLinks = document.querySelector('.nav-links');
        const navbar = document.querySelector('.navbar');
        const adminToolbar = document.getElementById('admin-toolbar');
        const adminToolbarLabel = document.getElementById('admin-toolbar-label');
        const editProfileBtn = document.getElementById('admin-edit-profile-btn');
        const restoreHiddenBtn = document.getElementById('admin-restore-hidden-btn');
        const hiddenCountEl = document.getElementById('hidden-cards-count');

        document.querySelectorAll('[data-static-key]').forEach(card => {
            const key = card.getAttribute('data-static-key');
            const headingEl = card.querySelector('h4, h3');
            const descEl = card.querySelector('.activity-content p, .dash-card p, .case-study-card p');
            const imgEl = card.querySelector('img');
            const linkEl = card.querySelector('a.news-btn');
            const iconEl = card.querySelector('.dash-card > i');

            let section = 'about';
            if (card.closest('#projects')) section = 'projects';
            else if (card.closest('#casestudy')) section = 'casestudy';

            staticCardSnapshots.set(key, {
                section,
                title_en: headingEl?.getAttribute('data-en') || headingEl?.textContent?.trim() || '',
                title_ne: headingEl?.getAttribute('data-ne') || headingEl?.textContent?.trim() || '',
                description_en: descEl?.textContent?.trim() || '',
                description_ne: descEl?.textContent?.trim() || '',
                imageUrl: imgEl?.getAttribute('src') || '',
                link: linkEl?.getAttribute('href') || '',
                icon: iconEl?.className || ''
            });
        });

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
                if (isMatch) nav.setAttribute('aria-current', 'page');
                else nav.removeAttribute('aria-current');
            });
        }

        function scrollToSection(cleanId) {
            const targetEl = document.getElementById(cleanId);
            if (!targetEl) return;

            lockedSectionId = cleanId;
            setActiveSection(cleanId);

            const offset = syncScrollOffset();
            const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;

            window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
            try { history.replaceState(null, '', `#${cleanId}`); } catch {}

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
                if (navLinks && navLinks.classList.contains('active')) navLinks.classList.remove('active');
            });
        });

        function updateActiveOnScroll() {
            if (!sections.length) return;
            if (lockedSectionId) {
                setActiveSection(lockedSectionId);
                return;
            }
            const offset = syncScrollOffset();
            const viewportBottom = window.scrollY + window.innerHeight;
            const docHeight = document.documentElement.scrollHeight;

            if (viewportBottom >= docHeight - 24) {
                setActiveSection(sections[sections.length - 1].id);
                return;
            }

            const anchorY = offset + Math.min(180, window.innerHeight * 0.25);
            let activeSec = sections[0];
            for (const sec of sections) {
                if (sec.getBoundingClientRect().top <= anchorY) activeSec = sec;
            }
            setActiveSection(activeSec.id);
        }

        window.addEventListener('scroll', updateActiveOnScroll, { passive: true });
        window.addEventListener('resize', () => {
            syncScrollOffset();
            updateActiveOnScroll();
        });
        syncScrollOffset();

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

        const SECTION_FORM_CONFIG = {
            home: { addLabel: 'Add Home Note', editLabel: 'Edit Home Note', titleEn: 'Note Heading (English)', titleNe: 'नोट शीर्षक (नेपाली)', descEn: 'Profile / Note Content (English)', descNe: 'विवरण (नेपाली)' },
            about: { addLabel: 'Add Activity', editLabel: 'Edit Activity', titleEn: 'Activity Title (English)', titleNe: 'क्रियाकलाप शीर्षक (नेपाली)', descEn: 'Activity Details (English)', descNe: 'क्रियाकलाप विवरण (नेपाली)' },
            leadership: { addLabel: 'Add Leadership Role', editLabel: 'Edit Leadership Role', titleEn: 'Role Title (English)', titleNe: 'पद / भूमिका (नेपाली)', descEn: 'Responsibility Summary (English)', descNe: 'जिम्मेवारी विवरण (नेपाली)' },
            fellowships: { addLabel: 'Add Fellowship', editLabel: 'Edit Fellowship', titleEn: 'Fellowship Title (English)', titleNe: 'फेलोसिप शीर्षक (नेपाली)', descEn: 'Program Summary (English)', descNe: 'कार्यक्रम विवरण (नेपाली)' },
            projects: { addLabel: 'Add Project', editLabel: 'Edit Project', titleEn: 'Project Name (English)', titleNe: 'परियोजना नाम (नेपाली)', descEn: 'Project Overview (English)', descNe: 'परियोजना विवरण (नेपाली)' },
            casestudy: { addLabel: 'Add Case Study', editLabel: 'Edit Case Study', titleEn: 'Case Study Title (English)', titleNe: 'केस अध्ययन शीर्षक (नेपाली)', descEn: 'Overview (English)', descNe: 'अवलोकन (नेपाली)' },
            contact: { addLabel: 'Add Contact Note', editLabel: 'Edit Contact Note', titleEn: 'Contact Label (English)', titleNe: 'सम्पर्क शीर्षक (नेपाली)', descEn: 'Contact Details (English)', descNe: 'सम्पर्क विवरण (नेपाली)' }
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

        function handleAuthFailure() {
            sessionStorage.removeItem('adminToken');
            sessionStorage.removeItem('adminId');
            isAdmin = false;
            if (messagesModal) messagesModal.style.display = 'none';
            if (crudModal) crudModal.style.display = 'none';
            if (profileModal) profileModal.style.display = 'none';
            updateAdminUI();
            alert('Admin session expired. Please log in again.');
        }

        async function saveProfileState(nextState) {
            const token = sessionStorage.getItem('adminToken');
            if (!token) return null;
            const res = await fetch(`${API_BASE}/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(nextState)
            });
            if (res.status === 401 || res.status === 403) {
                handleAuthFailure();
                return null;
            }
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.message || 'Failed to save profile.');
            profileState = {
                ...DEFAULT_PROFILE,
                ...data,
                infoFields: Array.isArray(data.infoFields) && data.infoFields.length
                    ? data.infoFields
                    : DEFAULT_INFO_FIELDS.map(f => ({ ...f })),
                cardOverrides: data.cardOverrides && typeof data.cardOverrides === 'object' ? data.cardOverrides : {},
                hiddenKeys: Array.isArray(data.hiddenKeys) ? data.hiddenKeys : []
            };
            renderProfileFn();
            syncStaticCardsFn();
            renderProfileFieldsModalList();
            return profileState;
        }

        renderProfileFn = () => {
            const isNe = currentLang === 'ne';
            const fields = Array.isArray(profileState.infoFields) ? profileState.infoFields : DEFAULT_INFO_FIELDS;

            const nameField = fields.find(f => f.key === 'name' || f.isHeader);
            const roleField = fields.find(f => f.key === 'role' || f.isRole);
            const listFields = fields.filter(f => f !== nameField && f !== roleField);

            const nameEl = document.getElementById('profile-name');
            if (nameEl && nameField) nameEl.textContent = isNe ? nameField.value_ne : nameField.value_en;

            const roleEl = document.getElementById('profile-role');
            if (roleEl && roleField) roleEl.textContent = isNe ? roleField.value_ne : roleField.value_en;

            const photoEl = document.getElementById('profile-photo');
            if (photoEl && profileState.photoUrl) photoEl.src = profileState.photoUrl;

            const infoListEl = document.getElementById('profile-info-list');
            if (infoListEl) {
                infoListEl.innerHTML = listFields.map(field => {
                    const label = isNe ? field.label_ne : field.label_en;
                    const value = isNe ? field.value_ne : field.value_en;
                    const actions = isAdmin ? `
                        <span class="info-row-actions" style="margin-left: auto; display: inline-flex; gap: 0.35rem;">
                            <button type="button" class="btn-edit" style="padding: 0.25rem 0.55rem; font-size: 0.78rem;" data-profile-action="edit" data-key="${escapeHTML(field.key)}">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                            <button type="button" class="btn-delete" style="padding: 0.25rem 0.55rem; font-size: 0.78rem;" data-profile-action="delete" data-key="${escapeHTML(field.key)}">
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </span>
                    ` : '';
                    return `
                        <li>
                            <i class="${escapeHTML(field.icon || 'fa-solid fa-circle-info')}"></i>
                            <strong>${escapeHTML(label)}</strong>
                            <span>${escapeHTML(value)}</span>
                            ${actions}
                        </li>
                    `;
                }).join('');
            }

            const contactField = fields.find(f => f.key === 'contact');
            const addressField = fields.find(f => f.key === 'address');
            const phoneEl = document.getElementById('contact-phone');
            const addrEl = document.getElementById('contact-address');
            const emailEl = document.getElementById('contact-email');
            if (phoneEl && contactField) phoneEl.textContent = isNe ? contactField.value_ne : contactField.value_en;
            if (addrEl && addressField) addrEl.textContent = isNe ? addressField.value_ne : addressField.value_en;
            if (emailEl && profileState.email) emailEl.textContent = profileState.email;
        };

        function openEditStaticCard(key) {
            const snap = staticCardSnapshots.get(key);
            if (!snap) return;
            const ov = (profileState.cardOverrides && profileState.cardOverrides[key]) || {};

            crudForm.reset();
            document.getElementById('crud-id').value = `static:${key}`;
            document.getElementById('crud-section').value = snap.section;
            applyCrudSectionFormat(snap.section, true);

            document.getElementById('crud-title-en').value = ov.title_en ?? snap.title_en;
            document.getElementById('crud-title-ne').value = ov.title_ne ?? snap.title_ne;
            document.getElementById('crud-caption-en').value = ov.caption_en || '';
            document.getElementById('crud-caption-ne').value = ov.caption_ne || '';
            document.getElementById('crud-desc-en').value = ov.description_en ?? snap.description_en;
            document.getElementById('crud-desc-ne').value = ov.description_ne ?? snap.description_ne;
            document.getElementById('crud-image').value = ov.imageUrl ?? snap.imageUrl;
            document.getElementById('crud-video').value = ov.videoUrl || '';
            document.getElementById('crud-link').value = ov.link ?? snap.link;
            document.getElementById('crud-icon').value = ov.icon ?? snap.icon;
            document.getElementById('crud-sub-en').value = ov.sub_en || '';

            if (crudStatus) { crudStatus.textContent = ''; crudStatus.style.color = ''; }
            crudModal.style.display = 'flex';
        }

        async function hideStaticCard(key, confirmText = 'Hide this card? You can restore it anytime.') {
            if (!confirm(confirmText)) return;
            const nextHidden = Array.from(new Set([...(profileState.hiddenKeys || []), key]));
            await saveProfileState({ ...profileState, hiddenKeys: nextHidden });
        }

        syncStaticCardsFn = () => {
            const hiddenSet = new Set(profileState.hiddenKeys || []);
            const overrides = profileState.cardOverrides || {};
            let hiddenCount = 0;

            document.querySelectorAll('[data-static-key]').forEach(card => {
                const key = card.getAttribute('data-static-key');
                const isHidden = hiddenSet.has(key);
                if (isHidden) hiddenCount += 1;
                card.style.display = isHidden ? 'none' : '';

                const ov = overrides[key];
                if (ov) {
                    const headingEl = card.querySelector('h4, h3');
                    if (headingEl) {
                        const nextTitle = currentLang === 'ne' ? (ov.title_ne || ov.title_en) : (ov.title_en || ov.title_ne);
                        if (nextTitle) headingEl.textContent = nextTitle;
                    }
                    const imgEl = card.querySelector('img');
                    if (imgEl && ov.imageUrl) imgEl.src = ov.imageUrl;
                    const linkEl = card.querySelector('a.news-btn');
                    if (linkEl && ov.link) linkEl.href = ov.link;
                }

                let bar = card.querySelector('.static-admin-actions');
                if (isAdmin && !isHidden) {
                    if (!bar) {
                        bar = document.createElement('div');
                        bar.className = 'card-admin-actions static-admin-actions';
                        bar.innerHTML = `
                            <button type="button" class="btn-edit static-edit-btn"><i class="fa-solid fa-pen"></i> Edit</button>
                            <button type="button" class="btn-delete static-delete-btn"><i class="fa-solid fa-trash"></i> Delete</button>
                            <button type="button" class="btn-secondary static-hide-btn"><i class="fa-solid fa-eye-slash"></i> Hide</button>
                        `;
                        bar.querySelector('.static-edit-btn').addEventListener('click', () => openEditStaticCard(key));
                        bar.querySelector('.static-delete-btn').addEventListener('click', () => hideStaticCard(key, 'Delete this card from view? You can restore it via Restore Hidden.'));
                        bar.querySelector('.static-hide-btn').addEventListener('click', () => hideStaticCard(key));
                        card.appendChild(bar);
                    }
                } else if (bar) {
                    bar.remove();
                }
            });

            if (hiddenCountEl) hiddenCountEl.textContent = String(hiddenCount);
            if (restoreHiddenBtn) {
                restoreHiddenBtn.style.display = (isAdmin && hiddenCount > 0) ? 'inline-flex' : 'none';
            }
        };

        if (restoreHiddenBtn) {
            restoreHiddenBtn.addEventListener('click', async () => {
                if (!confirm('Restore all hidden/deleted default cards?')) return;
                await saveProfileState({ ...profileState, hiddenKeys: [] });
            });
        }

        function extraActionsHTML(section, id) {
            if (!isAdmin || !id) return '';
            return `
                <div class="card-admin-actions">
                    <button class="btn-edit" type="button" data-action="edit" data-section="${escapeHTML(section)}" data-id="${escapeHTML(String(id))}">
                        <i class="fa-solid fa-pen"></i> Edit
                    </button>
                    <button class="btn-delete" type="button" data-action="delete" data-section="${escapeHTML(section)}" data-id="${escapeHTML(String(id))}">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                </div>
            `;
        }

        function mediaHTML(item, title) {
            const parts = [];
            if (item.imageUrl) parts.push(`<img src="${escapeHTML(item.imageUrl)}" alt="${escapeHTML(title || '')}">`);
            if (item.videoUrl) parts.push(`<video class="card-video" src="${escapeHTML(item.videoUrl)}" controls preload="metadata"></video>`);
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

        async function loadProfile() {
            try {
                const res = await fetch(`${API_BASE}/profile`);
                if (res.ok) {
                    const data = await res.json();
                    if (data && typeof data === 'object') {
                        profileState = {
                            ...DEFAULT_PROFILE,
                            ...data,
                            infoFields: Array.isArray(data.infoFields) && data.infoFields.length
                                ? data.infoFields
                                : DEFAULT_INFO_FIELDS.map(f => ({ ...f })),
                            cardOverrides: data.cardOverrides && typeof data.cardOverrides === 'object' ? data.cardOverrides : {},
                            hiddenKeys: Array.isArray(data.hiddenKeys) ? data.hiddenKeys : []
                        };
                    }
                }
            } catch {}
            renderProfileFn();
            syncStaticCardsFn();
        }

        async function loadExtraItems() {
            await Promise.all(Object.keys(extraStore).map(async section => {
                try {
                    const res = await fetch(`${API_BASE}/items/${section}`);
                    if (res.ok) {
                        const data = await res.json();
                        if (Array.isArray(data)) extraStore[section] = data;
                    }
                } catch {}
            }));
            renderExtraItemsFn();
        }

        // Profile Individual Field Editor Modal
        const profileModal = document.getElementById('profile-modal');
        const profileFieldForm = document.getElementById('profile-field-form');
        const profileFieldsList = document.getElementById('profile-fields-list');
        const profileStatus = document.getElementById('profile-status');

        function resetProfileFieldForm() {
            document.getElementById('prof-field-key').value = '';
            document.getElementById('prof-label-en').value = '';
            document.getElementById('prof-label-ne').value = '';
            document.getElementById('prof-value-en').value = '';
            document.getElementById('prof-value-ne').value = '';
            document.getElementById('prof-icon-input').value = 'fa-solid fa-circle-info';
            const titleEl = document.getElementById('profile-field-form-title');
            if (titleEl) titleEl.textContent = 'Add New Profile Info Field (EN / NE)';
        }

        function fillProfileFieldForm(key) {
            const field = (profileState.infoFields || []).find(f => f.key === key);
            if (!field) return;
            document.getElementById('prof-field-key').value = field.key;
            document.getElementById('prof-label-en').value = field.label_en || '';
            document.getElementById('prof-label-ne').value = field.label_ne || '';
            document.getElementById('prof-value-en').value = field.value_en || '';
            document.getElementById('prof-value-ne').value = field.value_ne || '';
            document.getElementById('prof-icon-input').value = field.icon || 'fa-solid fa-circle-info';
            const titleEl = document.getElementById('profile-field-form-title');
            if (titleEl) titleEl.textContent = `Edit Field: ${field.label_en || field.key}`;
        }

        function renderProfileFieldsModalList() {
            if (!profileFieldsList) return;
            const fields = profileState.infoFields || [];
            profileFieldsList.innerHTML = fields.map(f => `
                <div class="message-item" style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem;">
                    <div>
                        <strong>${escapeHTML(f.label_en)} / ${escapeHTML(f.label_ne)}</strong>
                        <p class="message-body" style="margin:0;">EN: ${escapeHTML(f.value_en)}<br>NE: ${escapeHTML(f.value_ne)}</p>
                    </div>
                    <div style="display:flex; gap:0.4rem;">
                        <button type="button" class="btn-edit" data-prof-edit="${escapeHTML(f.key)}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button type="button" class="btn-delete" data-prof-del="${escapeHTML(f.key)}"><i class="fa-solid fa-trash"></i> Delete</button>
                    </div>
                </div>
            `).join('');
        }

        if (editProfileBtn && profileModal) {
            editProfileBtn.addEventListener('click', () => {
                document.getElementById('prof-photo-url').value = profileState.photoUrl || '';
                document.getElementById('prof-email-input').value = profileState.email || '';
                const fileEl = document.getElementById('prof-photo-file');
                if (fileEl) fileEl.value = '';
                resetProfileFieldForm();
                renderProfileFieldsModalList();
                if (profileStatus) profileStatus.textContent = '';
                profileModal.style.display = 'flex';
            });
        }

        document.getElementById('profile-modal-close')?.addEventListener('click', () => {
            if (profileModal) profileModal.style.display = 'none';
        });
        document.getElementById('profile-field-reset')?.addEventListener('click', resetProfileFieldForm);

        document.addEventListener('click', async (e) => {
            if (!isAdmin) return;
            const rowEdit = e.target.closest('button[data-profile-action="edit"]');
            if (rowEdit) {
                if (profileModal) {
                    document.getElementById('prof-photo-url').value = profileState.photoUrl || '';
                    document.getElementById('prof-email-input').value = profileState.email || '';
                    renderProfileFieldsModalList();
                    profileModal.style.display = 'flex';
                }
                fillProfileFieldForm(rowEdit.getAttribute('data-key'));
                return;
            }
            const rowDel = e.target.closest('button[data-profile-action="delete"]');
            if (rowDel) {
                const key = rowDel.getAttribute('data-key');
                if (!confirm('Delete this profile info field?')) return;
                const nextFields = (profileState.infoFields || []).filter(f => f.key !== key);
                await saveProfileState({ ...profileState, infoFields: nextFields });
                return;
            }
            const modalEdit = e.target.closest('button[data-prof-edit]');
            if (modalEdit) {
                fillProfileFieldForm(modalEdit.getAttribute('data-prof-edit'));
                return;
            }
            const modalDel = e.target.closest('button[data-prof-del]');
            if (modalDel) {
                const key = modalDel.getAttribute('data-prof-del');
                if (!confirm('Delete this profile info field?')) return;
                const nextFields = (profileState.infoFields || []).filter(f => f.key !== key);
                await saveProfileState({ ...profileState, infoFields: nextFields });
            }
        });

        async function uploadMediaFile(file, fieldName, token) {
            const formData = new FormData();
            formData.append(fieldName, file);
            const res = await fetch(`${API_BASE}/upload`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.url) throw new Error(data.message || `${fieldName} upload failed.`);
            return data.url;
        }

        if (profileFieldForm) {
            profileFieldForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const token = sessionStorage.getItem('adminToken');
                if (!token) return;

                let photoUrl = document.getElementById('prof-photo-url')?.value?.trim() || profileState.photoUrl || '';
                const photoFile = document.getElementById('prof-photo-file')?.files?.[0];
                const email = document.getElementById('prof-email-input')?.value?.trim() || profileState.email || '';

                const keyInput = document.getElementById('prof-field-key')?.value?.trim() || '';
                const label_en = document.getElementById('prof-label-en')?.value?.trim() || '';
                const label_ne = document.getElementById('prof-label-ne')?.value?.trim() || '';
                const value_en = document.getElementById('prof-value-en')?.value?.trim() || '';
                const value_ne = document.getElementById('prof-value-ne')?.value?.trim() || '';
                const icon = document.getElementById('prof-icon-input')?.value?.trim() || 'fa-solid fa-circle-info';

                try {
                    if (photoFile) {
                        if (profileStatus) { profileStatus.style.color = '#0284c7'; profileStatus.textContent = 'Uploading photo...'; }
                        photoUrl = await uploadMediaFile(photoFile, 'image', token);
                        document.getElementById('prof-photo-url').value = photoUrl;
                    }

                    const fields = [...(profileState.infoFields || [])];
                    if (keyInput) {
                        const idx = fields.findIndex(f => f.key === keyInput);
                        if (idx !== -1) {
                            fields[idx] = { ...fields[idx], label_en, label_ne, value_en, value_ne, icon };
                        }
                    } else {
                        fields.push({ key: `custom_${Date.now()}`, icon, label_en, label_ne, value_en, value_ne });
                    }

                    await saveProfileState({ ...profileState, photoUrl, email, infoFields: fields });
                    resetProfileFieldForm();
                    if (profileStatus) { profileStatus.style.color = '#16a34a'; profileStatus.textContent = 'Saved!'; }
                } catch (err) {
                    if (profileStatus) { profileStatus.style.color = '#dc2626'; profileStatus.textContent = err.message || 'Save failed.'; }
                }
            });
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
            const res = await fetch(`${API_BASE}/messages`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.status === 401 || res.status === 403) { handleAuthFailure(); return []; }
            if (!res.ok) return [];
            return res.json();
        }

        async function refreshUnreadBadge() {
            if (!isAdmin || !unreadBadge) return;
            try {
                const msgs = await fetchAdminMessages();
                unreadBadge.textContent = String(msgs.length);
            } catch {}
        }

        function updateAdminUI() {
            if (adminToolbar) adminToolbar.style.display = isAdmin ? 'flex' : 'none';
            if (editProfileBtn) editProfileBtn.style.display = isAdmin ? 'inline-flex' : 'none';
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
            renderProfileFn();
            renderExtraItemsFn();
            syncStaticCardsFn();
            if (isAdmin) refreshUnreadBadge();
        }

        if (hiddenTrigger && loginModal) {
            hiddenTrigger.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (loginError) loginError.textContent = '';
                loginModal.style.display = 'flex';
                document.getElementById('admin-id')?.focus();
            });
        }

        document.getElementById('admin-login-close')?.addEventListener('click', () => { loginModal.style.display = 'none'; });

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

        document.getElementById('admin-logout-btn')?.addEventListener('click', () => {
            sessionStorage.removeItem('adminToken');
            sessionStorage.removeItem('adminId');
            isAdmin = false;
            if (messagesModal) messagesModal.style.display = 'none';
            if (crudModal) crudModal.style.display = 'none';
            if (profileModal) profileModal.style.display = 'none';
            updateAdminUI();
        });

        // CRUD Modal Logic
        const crudModal = document.getElementById('crud-modal');
        const crudForm = document.getElementById('crud-form');
        const crudStatus = document.getElementById('crud-status');

        document.querySelectorAll('.admin-add-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.getAttribute('data-section') || 'about';
                crudForm.reset();
                document.getElementById('crud-id').value = '';
                document.getElementById('crud-section').value = section;
                applyCrudSectionFormat(section, false);
                if (crudStatus) { crudStatus.textContent = ''; crudStatus.style.color = ''; }
                crudModal.style.display = 'flex';
            });
        });

        window.openEditExtra = (section, id) => {
            const item = (extraStore[section] || []).find(x => String(x._id) === String(id));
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
            if (crudStatus) { crudStatus.textContent = ''; crudStatus.style.color = ''; }
            crudModal.style.display = 'flex';
        };

        window.deleteExtraItem = async (section, id) => {
            if (!confirm('Delete this added item?')) return;
            const token = sessionStorage.getItem('adminToken');
            if (!token) return;
            const res = await fetch(`${API_BASE}/items/${encodeURIComponent(id)}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.status === 401 || res.status === 403) return handleAuthFailure();
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert(err.message || 'Failed to delete item.');
                return;
            }
            extraStore[section] = (extraStore[section] || []).filter(x => String(x._id) !== String(id));
            renderExtraItemsFn();
        };

        document.addEventListener('click', async (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn || !isAdmin) return;
            const action = btn.getAttribute('data-action');
            const section = btn.getAttribute('data-section');
            const id = btn.getAttribute('data-id');
            if (!section || !id) return;

            if (action === 'edit') window.openEditExtra(section, id);
            else if (action === 'delete') await window.deleteExtraItem(section, id);
        });

        document.getElementById('crud-modal-close')?.addEventListener('click', () => { crudModal.style.display = 'none'; });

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
                    if (imageFileInput?.files?.[0]) {
                        if (crudStatus) { crudStatus.style.color = '#0284c7'; crudStatus.textContent = 'Uploading image to Cloudinary...'; }
                        imageUrl = await uploadMediaFile(imageFileInput.files[0], 'image', token);
                        document.getElementById('crud-image').value = imageUrl;
                    }
                    if (videoFileInput?.files?.[0]) {
                        if (crudStatus) { crudStatus.style.color = '#0284c7'; crudStatus.textContent = 'Uploading video to Cloudinary...'; }
                        videoUrl = await uploadMediaFile(videoFileInput.files[0], 'video', token);
                        document.getElementById('crud-video').value = videoUrl;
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

                    if (id.startsWith('static:')) {
                        const staticKey = id.slice('static:'.length);
                        const nextOverrides = {
                            ...(profileState.cardOverrides || {}),
                            [staticKey]: {
                                ...payload,
                                icon: payload.extra.icon
                            }
                        };
                        await saveProfileState({ ...profileState, cardOverrides: nextOverrides });
                        crudModal.style.display = 'none';
                        return;
                    }

                    const url = id ? `${API_BASE}/items/${encodeURIComponent(id)}` : `${API_BASE}/items`;
                    const method = id ? 'PUT' : 'POST';
                    const res = await fetch(url, {
                        method,
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                        body: JSON.stringify(payload)
                    });
                    if (res.status === 401 || res.status === 403) return handleAuthFailure();
                    const saved = await res.json().catch(() => ({}));
                    if (!res.ok) throw new Error(saved.message || 'Failed to save item.');

                    if (id) {
                        const idx = extraStore[section].findIndex(x => String(x._id) === String(id));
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
                    <button class="btn-delete" type="button" onclick="window.deleteVisitorMessage('${escapeHTML(String(msg._id))}')">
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

        document.getElementById('messages-modal-close')?.addEventListener('click', () => { messagesModal.style.display = 'none'; });

        window.deleteVisitorMessage = async (id) => {
            if (!confirm('Delete this visitor message?')) return;
            const token = sessionStorage.getItem('adminToken');
            if (!token) return;
            const res = await fetch(`${API_BASE}/messages/${encodeURIComponent(id)}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.status === 401 || res.status === 403) return handleAuthFailure();
            if (res.ok) {
                const msgs = await fetchAdminMessages();
                if (unreadBadge) unreadBadge.textContent = String(msgs.length);
                renderMessagesModal(msgs);
            }
        };

        applyLanguage(currentLang);
        Promise.all([loadProfile(), loadExtraItems()]).then(() => {
            updateAdminUI();
            updateActiveOnScroll();
        });
    });
})();
