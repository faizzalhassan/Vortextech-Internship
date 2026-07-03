/* ============================================================
   Project Category Tabs — Websites / Web Applications
   ============================================================ */
(function () {
    'use strict';

    const tabButtons = Array.from(document.querySelectorAll('.tab-btn'));
    const panels = Array.from(document.querySelectorAll('.project-grid'));

    if (!tabButtons.length || !panels.length) return;

    function activateTab(targetBtn, { focus = false } = {}) {
        tabButtons.forEach((btn) => {
            const isTarget = btn === targetBtn;
            btn.classList.toggle('is-active', isTarget);
            btn.setAttribute('aria-selected', String(isTarget));
            btn.setAttribute('tabindex', isTarget ? '0' : '-1');
        });

        panels.forEach((panel) => {
            const show = panel.id === targetBtn.dataset.target;
            panel.hidden = !show;
            if (show) {
                // restart the fade-in animation each time a category is shown
                panel.classList.remove('project-grid-enter');
                // eslint-disable-next-line no-unused-expressions
                panel.offsetWidth; // force reflow so the animation replays
                panel.classList.add('project-grid-enter');
            }
        });

        if (focus) targetBtn.focus();
    }

    tabButtons.forEach((btn, index) => {
        btn.setAttribute('tabindex', btn.classList.contains('is-active') ? '0' : '-1');

        btn.addEventListener('click', () => activateTab(btn));

        // Left/Right arrow key navigation between tabs, per WAI-ARIA tabs pattern
        btn.addEventListener('keydown', (e) => {
            let newIndex = null;
            if (e.key === 'ArrowRight') newIndex = (index + 1) % tabButtons.length;
            if (e.key === 'ArrowLeft') newIndex = (index - 1 + tabButtons.length) % tabButtons.length;
            if (e.key === 'Home') newIndex = 0;
            if (e.key === 'End') newIndex = tabButtons.length - 1;

            if (newIndex !== null) {
                e.preventDefault();
                activateTab(tabButtons[newIndex], { focus: true });
            }
        });
    });
})();

/* ============================================================
   Contact Form — validation + submit handling
   ============================================================ */
(function () {
    'use strict';

    const form = document.getElementById('contactForm');
    if (!form) return;

    const status = document.getElementById('formStatus');
    const submitBtn = form.querySelector('.form-submit');

    const rules = {
        name: (v) => v.trim().length >= 2 || 'Please enter your name.',
        email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Please enter a valid email address.',
        subject: (v) => v.trim().length >= 3 || 'Please add a short subject.',
        message: (v) => v.trim().length >= 10 || 'Message should be at least 10 characters.',
    };

    function fieldGroup(field) {
        return field.closest('.form-group');
    }

    function showError(field, message) {
        const group = fieldGroup(field);
        const errorEl = group.querySelector('.form-error');
        group.classList.add('has-error');
        if (errorEl) errorEl.textContent = message;
    }

    function clearError(field) {
        const group = fieldGroup(field);
        group.classList.remove('has-error');
        const errorEl = group.querySelector('.form-error');
        if (errorEl) errorEl.textContent = '';
    }

    function validateField(field) {
        const rule = rules[field.name];
        if (!rule) return true;
        const result = rule(field.value);
        if (result === true) {
            clearError(field);
            return true;
        }
        showError(field, result);
        return false;
    }

    // Validate on blur, and re-validate live once a field has already errored
    Object.keys(rules).forEach((name) => {
        const field = form.elements[name];
        if (!field) return;

        field.addEventListener('blur', () => validateField(field));
        field.addEventListener('input', () => {
            if (fieldGroup(field).classList.contains('has-error')) validateField(field);
        });
    });

    function setStatus(message, type) {
        status.textContent = message;
        status.classList.remove('is-success', 'is-error');
        if (type) status.classList.add(type);
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const fieldsValid = Object.keys(rules)
            .map((name) => form.elements[name])
            .filter(Boolean)
            .map(validateField);

        if (fieldsValid.includes(false)) {
            setStatus('Please fix the highlighted fields.', 'is-error');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.classList.add('is-loading');
        setStatus('', null);

        const payload = {
            name: form.elements.name.value.trim(),
            email: form.elements.email.value.trim(),
            subject: form.elements.subject.value.trim(),
            message: form.elements.message.value.trim(),
        };

        // No backend is wired up yet — this simulates a network request.
        // Replace this block with a real fetch() call to your API or form
        // service (e.g. Formspree, EmailJS, your own ASP.NET Core endpoint).
        submitContactForm(payload)
            .then(() => {
                setStatus('Thanks! Your message has been sent — I\'ll reply soon.', 'is-success');
                form.reset();
            })
            .catch(() => {
                setStatus('Something went wrong. Please email me directly instead.', 'is-error');
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.classList.remove('is-loading');
            });
    });

    function submitContactForm(payload) {
        return new Promise((resolve) => {
            setTimeout(() => resolve(payload), 900);
        });
    }
})();

/* ============================================================
   Footer — back to top
   ============================================================ */
(function () {
    'use strict';

    const backToTop = document.getElementById('backToTop');
    if (!backToTop) return;

    backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();