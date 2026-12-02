// ==UserScript==
// @name         Omni Assistant Beta
// @namespace    https://github.com/itsdust0n/OmniAssistant/beta
// @version      2.1.0-beta.1
// @description  Student feedback, settings and payroll estimates for Omni
// @author       itsdust0n
// @match        https://omni.top-academy.ru/*
// @icon         https://omni.top-academy.ru/favicon.ico?v=2
// @grant        none
// @run-at       document-idle
// @noframes
// @homepageURL  https://github.com/itsdust0n/OmniAssistant
// @supportURL   https://github.com/itsdust0n/OmniAssistant/issues
// @downloadURL  https://raw.githubusercontent.com/itsdust0n/OmniAssistant/beta/omniassistant.user.js
// @updateURL    https://raw.githubusercontent.com/itsdust0n/OmniAssistant/beta/omniassistant.meta.js
// ==/UserScript==

(function () {
    'use strict';

    // Each positive phrase is a predicate after the student's name.
    // Negative observations and actionable suggestions are deliberately separate.
    const positive = {
        listening: ['Внимательно слушает материал', [
            'внимательно воспринимает теоретический материал на занятиях',
            'уделяет должное внимание объяснению новых тем',
            'вдумчиво относится к материалу, который рассматривается на занятиях']],
        practice: ['Выполняет практические задания', [
            'выполняет практические задания в ходе занятий',
            'работает над практическими заданиями',
            'принимает участие в практической части занятий']],
        understanding: ['Хорошо усваивает материал', [
            'демонстрирует хорошее понимание изучаемых тем',
            'уверенно ориентируется в пройденном материале',
            'показывает хороший уровень усвоения материала']],
        accuracy: ['Аккуратно выполняет задания', [
            'внимательно относится к качеству выполненных заданий',
            'аккуратно и продуманно выполняет учебные задания',
            'проявляет аккуратность в работе над заданиями']],
        independent: ['Работает самостоятельно', [
            'демонстрирует самостоятельность при выполнении заданий',
            'самостоятельно справляется с учебными задачами',
            'проявляет самостоятельность в практической работе']],
        active: ['Активно участвует в занятиях', [
            'активно участвует в обсуждении учебного материала',
            'проявляет инициативу в ходе занятий',
            'принимает активное участие в учебном процессе']],
        teamwork: ['Хорошо работает в команде', [
            'эффективно взаимодействует с другими участниками группы',
            'демонстрирует хорошие навыки командной работы',
            'конструктивно участвует в совместном выполнении заданий']],
        progress: ['Демонстрирует прогресс', [
            'демонстрирует заметную положительную динамику в обучении',
            'показывает прогресс в освоении учебного материала',
            'постепенно совершенствует учебные навыки']],
        effort: ['Проявляет старание', [
            'прилагает усилия для освоения учебного материала',
            'проявляет старание в ходе занятий',
            'ответственно относится к работе над учебными задачами']],
        focusedQuality: ['Хорошие результаты при концентрации', [
            'показывает хорошие результаты, когда удаётся сосредоточиться на задании',
            'при достаточной концентрации демонстрирует уверенное понимание материала',
            'успешно справляется с заданиями в моменты сосредоточенной работы']],
        homework: ['Выполняет домашние задания', [
            'выполняет домашние задания', 'работает над домашними заданиями',
            'выполняет предусмотренную домашнюю работу']],
        homeworkOnTime: ['Сдаёт домашние задания в срок', [
            'соблюдает сроки сдачи домашних заданий', 'своевременно сдаёт домашние задания',
            'выполняет домашние задания в установленные сроки']],
        punctual: ['Приходит вовремя', [
            'соблюдает время начала занятий', 'приходит на занятия вовремя',
            'проявляет пунктуальность']]
    };
    const negative = {
        distraction: ['Трудности с концентрацией', [
            'иногда возникают трудности с концентрацией внимания',
            'не всегда удаётся сохранять внимание на учебном материале',
            'периодически внимание переключается с учебных задач на посторонние факторы'],
            ['поддерживать концентрацию на протяжении занятия', 'сосредоточиться на текущей задаче и сократить отвлекающие факторы']],
        discipline: ['Трудности с правилами общения', [
            'иногда возникают сложности с соблюдением правил общения на занятиях',
            'отдельного внимания требует соблюдение установленных норм взаимодействия',
            'не всегда удаётся придерживаться правил общения в учебной группе'],
            ['уделять внимание уважительному взаимодействию с участниками учебного процесса', 'соблюдать установленные правила общения']],
        passive: ['Недостаточно активно участвует', [
            'участие в обсуждениях пока остаётся ограниченным',
            'не всегда удаётся активно включаться в обсуждение материала',
            'есть возможность проявлять больше инициативы на занятиях'],
            ['чаще задавать вопросы и включаться в обсуждения', 'активнее участвовать в обсуждении материала']],
        homeworkMissing: ['Не выполняет домашние задания', [
            'домашние задания пока не выполняются',
            'на данный момент остаются невыполненные домашние задания',
            'выполнение домашней работы требует отдельного внимания'],
            ['выделять время на выполнение домашней работы', 'постепенно возвращаться к регулярному выполнению домашних заданий']],
        deadline: ['Сдаёт домашние задания с опозданием', [
            'возникают сложности со сроками сдачи домашних заданий',
            'домашние задания не всегда сдаются своевременно',
            'соблюдение сроков выполнения домашней работы требует внимания'],
            ['заранее планировать время на домашнюю работу', 'распределять выполнение домашних заданий с учётом сроков']],
        late: ['Опаздывает на занятия', [
            'отмечаются опоздания на занятия',
            'не всегда удаётся приходить к началу занятий',
            'пунктуальность пока требует дополнительного внимания'],
            ['планировать время с запасом, чтобы приходить к началу занятия', 'уделять больше внимания своевременному приходу на занятия']],
        difficulties: ['Трудности с усвоением материала', [
            'при освоении некоторых тем возникают трудности',
            'отдельные темы пока требуют дополнительной проработки',
            'не весь изучаемый материал пока удаётся освоить в полной мере'],
            ['возвращаться к сложным темам и задавать уточняющие вопросы', 'закреплять сложные темы небольшими практическими заданиями']],
        accuracyIssues: ['Недостаточно аккуратная работа', [
            'качество оформления отдельных заданий требует внимания',
            'иногда в выполненных заданиях встречаются недочёты',
            'есть возможность улучшить аккуратность выполнения заданий'],
            ['проверять выполненные задания перед сдачей', 'уделять внимание деталям и итоговой проверке работы']]
    };

    const pick = (items, rng) => items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
    const capitalize = s => s.charAt(0).toLocaleUpperCase('ru') + s.slice(1);
    const sentence = s => /[.!?…]$/.test(s) ? s : s + '.';
    const join = items => items.length < 2 ? (items[0] || '') : items.slice(0, -1).join(', ') + ' и ' + items.at(-1);
    const uniqueKnown = (items, dictionary) => [...new Set(items || [])].filter(key => Object.hasOwn(dictionary, key));

    // Pure generator: no DOM, persistence, network requests or side effects.
    function generateReview(state, rng = Math.random) {
        const name = String(state.name || '').trim().replace(/\s+/g, ' ');
        const good = uniqueKnown(state.positive, positive);
        const bad = uniqueKnown(state.negative, negative);
        if (!name) return { error: 'Укажите имя студента.' };
        if (!good.length) return { error: 'Отметьте хотя бы одну реальную сильную сторону студента.' };
        const conflicting = [['active', 'passive'], ['accuracy', 'accuracyIssues'], ['homeworkOnTime', 'deadline'], ['homeworkOnTime', 'homeworkMissing'], ['homework', 'homeworkMissing'], ['punctual', 'late']];
        for (const [p, n] of conflicting) {
            if (good.includes(p) && bad.includes(n)) return { error: `Уточните противоречивые критерии: «${positive[p][0]}» и «${negative[n][0]}».` };
        }
        const facts = good.map(key => pick(positive[key][1], rng));
        const firstGroupSize = good.slice(0, 2).includes('focusedQuality') ? 1 : 2;
        const parts = [sentence(`${name} ${join(facts.slice(0, firstGroupSize))}`)];
        // Avoid one enormous sentence when several strengths are selected.
        for (let i = firstGroupSize; i < facts.length;) {
            const size = good.slice(i, i + 2).includes('focusedQuality') ? 1 : 2;
            const group = facts.slice(i, i + size);
            const intro = i === firstGroupSize ? pick(['Кроме того,', 'Также важно отметить, что', 'Стоит отметить, что'], rng) : 'Также';
            parts.push(sentence(`${intro} ${name} ${join(group)}`));
            i += size;
        }
        if (bad.length) {
            const observations = bad.map(key => pick(negative[key][1], rng));
            for (let i = 0; i < observations.length; i += 2) {
                // Two impersonal clauses can have different subjects; a semicolon keeps them grammatical.
                parts.push(sentence(`${i === 0 ? pick(['Вместе с тем', 'При этом', 'Однако'], rng) + ' ' : ''}${i === 0 ? observations[i] : capitalize(observations[i])}${observations[i + 1] ? '; ' + observations[i + 1] : ''}`));
            }
            const advice = bad.map(key => pick(negative[key][2], rng));
            for (let i = 0; i < advice.length; i += 2) {
                parts.push(sentence(`${i === 0 ? 'Для дальнейшего развития рекомендую' : 'Также будет полезно'} ${join(advice.slice(i, i + 2))}`));
            }
            parts.push(pick([
                'Отмеченные сильные стороны дают хорошую основу для дальнейшего развития. Желаю успехов в освоении новых тем!',
                'Важно сохранить уже отмеченные сильные стороны и опираться на них в дальнейшей работе. Желаю уверенного продвижения вперёд!',
                'Есть хорошая основа для дальнейшего роста. Желаю успехов и уверенности в работе над новыми задачами!'
            ], rng));
        } else {
            parts.push(pick([
                'Такой подход создаёт хорошую основу для дальнейшего обучения. Желаю успехов в освоении новых тем!',
                'Важно сохранять этот подход к учебной работе и развивать имеющиеся навыки. Желаю дальнейших успехов!',
                'Отмеченные сильные стороны станут хорошей опорой при освоении новых тем. Желаю уверенного движения вперёд!'
            ], rng));
        }
        return { text: parts.join(' ') };
    }

    // Parse the actual summary format in Omni, never count schedule cells (one pair can list several groups).
    function parseDuration(value) {
        const text = String(value ?? '').trim().replace(/\s+/g, '').toLowerCase();
        const match = /^(?:(\d+)ч\.?)?(?:(\d+)мин\.?)?$/.exec(text);
        if (!match || (!match[1] && !match[2]) || Number(match[2] || 0) >= 60) return null;
        const minutes = Number(match[1] || 0) * 60 + Number(match[2] || 0);
        return Number.isSafeInteger(minutes) ? minutes : null;
    }
    function parsePairs(value) {
        const text = String(value ?? '').trim().replace(/\s+/g, '');
        if (!/^\d+$/.test(text)) return null;
        const n = Number(text);
        return Number.isSafeInteger(n) ? n : null;
    }
    function parseSummary(rows) {
        if (!Array.isArray(rows) || !rows.length) return null;
        const totals = rows.filter(r => String(r[0]).trim().toLowerCase() === 'всего');
        if (totals.length !== 1) return null;
        let pairs = 0, minutes = 0;
        for (const row of rows.filter(r => r !== totals[0])) {
            const p = parsePairs(row[1]), m = parseDuration(row[2]);
            if (row.length !== 3 || p === null || m === null) return null;
            pairs += p; minutes += m;
        }
        const total = totals[0];
        if (total.length !== 3 || pairs !== parsePairs(total[1]) || minutes !== parseDuration(total[2])) return null;
        return { pairs, minutes };
    }
    const DEFAULT_SETTINGS = Object.freeze({ reviews: true, payroll: true, mode: 'pair', rate: '', includeEvents: false, eventRate: '', deduction: '0' });
    function amount(value, max = 10000000) {
        const t = String(value ?? '').trim().replace(',', '.');
        if (!/^\d+(?:\.\d{1,2})?$/.test(t)) return null;
        const n = Number(t);
        return Number.isFinite(n) && n >= 0 && n <= max ? n : null;
    }
    function sanitizeSettings(s) {
        const x = s && typeof s === 'object' ? s : {};
        return { reviews: x.reviews !== false, payroll: x.payroll !== false,
            mode: ['pair','hour','academic'].includes(x.mode) ? x.mode : 'pair',
            rate: amount(x.rate) === null ? '' : String(amount(x.rate)),
            includeEvents: x.includeEvents === true,
            eventRate: amount(x.eventRate) === null ? '' : String(amount(x.eventRate)),
            deduction: String(amount(x.deduction,100) ?? 0) };
    }
    function estimatePayroll(lessons, events, settings) {
        if (!lessons || !events) return {error:'Отчёт ещё не готов.'};
        const cfg = sanitizeSettings(settings);
        const rate = amount(cfg.rate), eventRate = amount(cfg.eventRate);
        const units = x => cfg.mode === 'hour' ? x.minutes / 60 : cfg.mode === 'academic' ? x.minutes / 45 : x.pairs;
        if (rate === null) return {error:'Укажите ставку за занятия в настройках.'};
        if (cfg.includeEvents && units(events) > 0 && eventRate === null) return {error:'Укажите отдельную ставку за мероприятия.'};
        const lessonPay = Math.round(units(lessons) * rate * 100) / 100;
        const eventPay = cfg.includeEvents ? Math.round(units(events) * (eventRate ?? 0) * 100) / 100 : 0;
        const gross = Math.round((lessonPay + eventPay)*100)/100;
        return {lessonPay,eventPay,gross,net:Math.round(gross*(1-Number(cfg.deduction)/100)*100)/100};
    }

    // Supports standalone Node tests without introducing a browser global.
    if (typeof module === 'object' && module.exports && typeof document === 'undefined') {
        module.exports = { generateReview, positive, negative, parseDuration, parsePairs, parseSummary, estimatePayroll, sanitizeSettings };
        return;
    }

    // Only preferences are stored, never student names, drafts or report contents.
    const SETTINGS_KEY = 'omni-assistant-beta.settings.v1';
    let storageAvailable = true;
    function loadSettings() { try { return sanitizeSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch { storageAvailable = false; return {...DEFAULT_SETTINGS}; } }
    let settings = loadSettings();
    function saveSettings(value) {
        settings = sanitizeSettings(value);
        try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); storageAvailable = true; } catch { storageAvailable = false; }
        schedule();
    }
    const PANEL_ID = 'oa-review-assistant-v2';
    const STYLE_ID = 'oa-review-assistant-style-v2';
    const visible = el => !!el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const oneVisible = (root, selector) => {
        const candidates = Array.from(root.querySelectorAll(selector)).filter(node => visible(node) && !node.closest('#' + PANEL_ID));
        return candidates.length === 1 ? candidates[0] : null;
    };
    const normalize = s => String(s || '').trim().replace(/\s+/g, ' ');

    // The only place that depends on Omni's current markup.
    const OmniAdapter = {
        context() {
            if (!settings.reviews || !/^#\/stud_profile(?:[/?&]|$)/.test(location.hash)) return null;
            const reviews = oneVisible(document, '#reviews');
            if (reviews?.querySelector('#custom-checkbox-section')) return null; // Disable stable v1 before testing beta.
            const nameNode = oneVisible(document, '.student-name.ng-binding');
            if (!reviews || !nameNode) return null;
            const target = oneVisible(reviews, '.paddingLeft.clearfix.paddingRight');
            const fullName = normalize(nameNode.textContent);
            if (!target || !fullName) return null;
            // Never choose the first textarea on the page. Ambiguity disables insertion.
            const field = oneVisible(reviews, '.area_wrap textarea');
            return { route: location.href, reviews, target, nameNode, fullName, field };
        },
        same(a, b) {
            return !!a && !!b && a.route === b.route && a.reviews === b.reviews && a.target === b.target && a.nameNode === b.nameNode && a.fullName === b.fullName;
        },
        insert(field, text) {
            if (!field || !visible(field) || field.disabled || field.readOnly) throw new Error('Поле отзыва недоступно.');
            if (field.maxLength >= 0 && text.length > field.maxLength) throw new Error(`Отзыв превышает ограничение: ${field.maxLength} символов.`);
            const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
            setter.call(field, text);
            // Standard input event for framework bindings. No click, submit, save or API call.
            field.dispatchEvent(new Event('input', { bubbles: true }));
        }
    };

    function el(tag, attrs = {}, text = '') {
        const node = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
        if (text) node.textContent = text;
        return node;
    }
    function button(text, handler, primary = false) {
        const b = el('button', { type: 'button', class: primary ? 'oa-btn oa-primary' : 'oa-btn' }, text);
        b.addEventListener('click', handler);
        return b;
    }
    function installStyles() {
        if (document.getElementById(STYLE_ID)) return;
        const css = el('style', { id: STYLE_ID });
        css.textContent = `
            #${PANEL_ID}{box-sizing:border-box;margin:16px 0;padding:18px;background:#fff;color:#263244;border:1px solid #dce3ec;border-radius:14px;font:14px/1.55 system-ui,-apple-system,BlinkMacSystemFont,sans-serif;max-width:100%;box-shadow:0 3px 14px #20324b0a}
            #${PANEL_ID} *{box-sizing:border-box} #${PANEL_ID} h3{font:600 18px/1.4 system-ui;margin:0 0 3px;color:#17233a} #${PANEL_ID} p{margin:4px 0 12px}
            #${PANEL_ID} .oa-muted{color:#5c697b;font-size:12px} #${PANEL_ID} .oa-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;margin:14px 0}
            #${PANEL_ID} fieldset{border:1px solid #dce3ec;border-radius:10px;margin:0;padding:10px;min-width:0} #${PANEL_ID} legend{font-size:13px;font-weight:650;width:auto;border:0;margin:0;padding:0 6px;color:#344259}
            #${PANEL_ID} label.oa-check{display:flex;gap:8px;align-items:flex-start;font-weight:400;margin:5px 0;cursor:pointer;color:#263244} #${PANEL_ID} input[type=checkbox]{appearance:auto;flex:none;margin:4px 0 0;position:static;opacity:1;width:15px;height:15px;accent-color:#315baf}
            #${PANEL_ID} input.oa-name,#${PANEL_ID} textarea{display:block;width:100%;border:1px solid #cdd7e4;border-radius:8px;background:#fff;color:#17233a;padding:10px;font:inherit;line-height:1.6;box-shadow:none} #${PANEL_ID} textarea{min-height:165px;resize:vertical}
            #${PANEL_ID} .oa-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0} #${PANEL_ID} .oa-btn{border:1px solid #cdd7e4;border-radius:8px;padding:8px 12px;background:#fff;color:#263244;font:600 13px system-ui;cursor:pointer;min-height:36px} #${PANEL_ID} .oa-primary{background:#315baf;color:white;border-color:#315baf} #${PANEL_ID} .oa-btn:disabled{opacity:.45;cursor:not-allowed} #${PANEL_ID} :focus-visible{outline:2px solid #315baf;outline-offset:2px}
            #${PANEL_ID} .oa-status{min-height:20px;font-size:13px;margin:5px 0;color:#52617a} #${PANEL_ID} .oa-error{color:#a72b2b} #${PANEL_ID} .oa-preview-label{font-weight:600;display:block;margin-bottom:6px}
        `;
        (document.head || document.documentElement).appendChild(css);
    }

    let active = null;
    function mount(ctx) {
        installStyles();
        const panel = el('section', { id: PANEL_ID, 'aria-label': 'Помощник написания отзывов' });
        panel.append(el('h3', {}, 'Review Assistant'), el('p', { class: 'oa-muted' }, `Студент: ${ctx.fullName} · Черновик не отправляется автоматически`));
        const nameLabel = el('label', { for: 'oa-v2-name', class: 'oa-preview-label' }, 'Имя в отзыве');
        const name = el('input', { id: 'oa-v2-name', class: 'oa-name', type: 'text', autocomplete: 'off' });
        const names = ctx.fullName.split(/\s+/);
        name.value = names.length > 1 ? names[1] : names[0];
        panel.append(nameLabel, name);
        const grid = el('div', { class: 'oa-grid' });
        const controls = new Map();
        function group(title, dictionary, kind) {
            const fs = el('fieldset');
            fs.append(el('legend', {}, title));
            for (const [key, [label]] of Object.entries(dictionary)) {
                const row = el('label', { class: 'oa-check' });
                const cb = el('input', { type: 'checkbox', id: `oa-v2-${kind}-${key}` });
                controls.set(key, { cb, kind });
                row.append(cb, el('span', {}, label));
                fs.append(row);
            }
            return fs;
        }
        grid.append(group('Сильные стороны', positive, 'positive'), group('Зоны развития', negative, 'negative'));
        panel.append(grid, el('p', { class: 'oa-muted' }, 'Выберите наблюдаемые факты. Для сбалансированного отзыва нужна минимум одна сильная сторона.'));
        const preview = el('textarea', { id: 'oa-v2-preview', rows: '6', placeholder: 'Здесь появится черновик отзыва…' });
        const count = el('div', { class: 'oa-muted' }, '0 символов');
        const status = el('div', { class: 'oa-status', role: 'status', 'aria-live': 'polite' });
        const actions = el('div', { class: 'oa-actions' });
        let stale = true;
        let manual = false;
        let undo = null;
        const state = () => ({ name: name.value, positive: [...controls].filter(([,v]) => v.kind === 'positive' && v.cb.checked).map(([k]) => k), negative: [...controls].filter(([,v]) => v.kind === 'negative' && v.cb.checked).map(([k]) => k) });
        function notify(msg, error = false) { status.textContent = msg; status.classList.toggle('oa-error', error); }
        function sync() {
            const now = OmniAdapter.context();
            const valid = !stale && !!preview.value.trim() && OmniAdapter.same(ctx, now) && !(ctx.field && now?.field && ctx.field !== now.field);
            count.textContent = `${preview.value.length} символов`;
            copy.disabled = !valid;
            insert.disabled = !valid || !now?.field || now.field.disabled || now.field.readOnly || (now.field.maxLength >= 0 && preview.value.length > now.field.maxLength);
            restore.disabled = !undo || !OmniAdapter.same(ctx, now) || now?.field !== undo?.field || now?.field?.value !== undo?.inserted;
        }
        function change() { stale = true; notify('Параметры изменились. Сгенерируйте новый черновик.'); sync(); }
        function generate() {
            if (!OmniAdapter.same(ctx, OmniAdapter.context())) return notify('Профиль изменился. Откройте помощник заново.', true);
            const result = generateReview(state());
            if (result.error) { stale = true; notify(result.error, true); sync(); return; }
            if (manual && !window.confirm('Заменить отредактированный черновик новой формулировкой?')) return;
            preview.value = result.text; stale = false; manual = false;
            notify('Черновик готов. Проверьте его перед вставкой.'); sync();
        }
        const generateBtn = button('Сгенерировать / обновить', generate, true);
        const copy = button('Копировать', async () => {
            if (stale || !OmniAdapter.same(ctx, OmniAdapter.context())) return;
            try { await navigator.clipboard.writeText(preview.value); notify('Текст скопирован.'); }
            catch { preview.focus(); preview.select(); notify('Автокопирование недоступно. Скопируйте выделенный текст вручную.', true); }
        });
        const insert = button('Вставить в Omni', () => {
            const now = OmniAdapter.context();
            if (stale || !OmniAdapter.same(ctx, now) || !now.field || (ctx.field && ctx.field !== now.field)) return notify('Поле отзыва не найдено однозначно.', true);
            const text = preview.value.trim();
            if (!text) return;
            const field = now.field;
            const before = field.value;
            if (before === text) return notify('Этот текст уже находится в поле Omni.');
            if (before && !window.confirm('В поле Omni уже есть текст. Заменить его?')) return;
            const fresh = OmniAdapter.context();
            if (!OmniAdapter.same(ctx, fresh) || fresh.field !== field || field.value !== before) return notify('Профиль или текст изменился. Вставка отменена.', true);
            try {
                OmniAdapter.insert(field, text);
                undo = { field, before, inserted: text };
                notify('Текст вставлен. Проверьте его и самостоятельно сохраните отзыв средствами Omni.');
            } catch (err) { notify(err.message, true); }
            sync();
        });
        const restore = button('Отменить вставку', () => {
            const now = OmniAdapter.context();
            if (!undo || !OmniAdapter.same(ctx, now) || now.field !== undo.field || now.field.value !== undo.inserted) return notify('Поле изменилось. Автоматическое восстановление отменено.', true);
            try { OmniAdapter.insert(undo.field, undo.before); undo = null; notify('Предыдущий текст восстановлен.'); }
            catch (err) { notify(err.message, true); }
            sync();
        });
        const reset = button('Сбросить', () => {
            if (preview.value && !window.confirm('Очистить черновик и выбранные параметры? Текст в Omni не изменится.')) return;
            controls.forEach(({ cb }) => { cb.checked = false; });
            preview.value = ''; stale = true; manual = false; notify('Параметры сброшены.'); sync();
        });
        // Mutually exclusive homework states and attendance states; other contradictions are validated.
        const exclusive = [['homework', 'homeworkOnTime', 'homeworkMissing', 'deadline'], ['punctual', 'late']];
        controls.forEach(({ cb }, key) => cb.addEventListener('change', () => {
            if (cb.checked) exclusive.filter(g => g.includes(key)).forEach(g => g.forEach(other => { if (other !== key) controls.get(other).cb.checked = false; }));
            change();
        }));
        name.addEventListener('input', change);
        preview.addEventListener('input', () => { manual = true; sync(); });
        panel.append(el('label', { for: preview.id, class: 'oa-preview-label' }, 'Предварительный просмотр'), preview, count);
        actions.append(generateBtn, copy, insert, restore, reset);
        panel.append(actions, status);
        // No form, submit button or native Omni button is created or activated.
        panel.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === name) e.preventDefault(); });
        ctx.target.append(panel);
        active = { ctx, panel, sync };
        sync();
    }

    // Settings UI is opened from the actual Omni sidebar; it never changes the Angular route.
    const NAV_ID = 'oa-beta-nav', SETTINGS_ID = 'oa-beta-settings', PAYROLL_ID = 'oa-beta-payroll';
    function installModuleStyles() {
        if (document.getElementById('oa-beta-module-style')) return;
        const css = el('style',{id:'oa-beta-module-style'});
        css.textContent = `
        #${NAV_ID} button{display:flex;gap:12px;align-items:center;width:100%;min-height:48px;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;padding:8px 14px;font:inherit;box-sizing:border-box}
        #${NAV_ID} button:hover{background:#8882} #${NAV_ID} .oa-nav-icon{font-size:23px;flex:none;line-height:1} .hidden-menu #${NAV_ID} .oa-nav-label{display:none}
        #${SETTINGS_ID},#${PAYROLL_ID}{font:14px/1.5 system-ui,-apple-system,sans-serif;color:#263244;background:#fff;border:1px solid #dce3ec;border-radius:12px;box-sizing:border-box}
        #${SETTINGS_ID}{width:min(530px,calc(100vw - 32px));max-height:85vh;overflow:auto;padding:24px;margin:auto;position:fixed;inset:0;z-index:999999} #${SETTINGS_ID}::backdrop{background:#14233b66}
        #${PAYROLL_ID}{margin:14px 0;padding:18px;max-width:100%} #${SETTINGS_ID} *,#${PAYROLL_ID} *{box-sizing:border-box}
        #${SETTINGS_ID} h2,#${PAYROLL_ID} h3{font:650 19px/1.3 system-ui;margin:0 0 8px;color:#17233a}
        #${SETTINGS_ID} label{display:block;color:#263244;font:inherit;margin:12px 0} #${SETTINGS_ID} input[type=checkbox]{appearance:auto;position:static;opacity:1;display:inline-block;width:16px;height:16px;margin:0 8px 0 0;vertical-align:middle;accent-color:#315baf}
        #${SETTINGS_ID} input[type=text],#${SETTINGS_ID} select{display:block;appearance:auto;width:100%;height:40px;border:1px solid #ccd5e1;border-radius:7px;padding:7px 10px;background:#fff;color:#17233a;font:inherit;margin:5px 0 0;box-shadow:none}
        #${SETTINGS_ID} button,#${PAYROLL_ID} button{padding:8px 13px;border:1px solid #ccd5e1;border-radius:8px;background:#fff;color:#263244;cursor:pointer;font:600 13px system-ui} #${SETTINGS_ID} .oa-primary{background:#315baf;color:#fff;border-color:#315baf}
        #${SETTINGS_ID} .oa-muted,#${PAYROLL_ID} .oa-muted{color:#5c697b;font-size:12px} #${SETTINGS_ID} .oa-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
        #${PAYROLL_ID} .oa-pay-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:10px;margin:12px 0} #${PAYROLL_ID} .oa-stat{padding:12px;border:1px solid #e0e5ed;border-radius:9px} #${PAYROLL_ID} .oa-stat strong{display:block;font:650 20px/1.4 system-ui;color:#17233a;overflow-wrap:anywhere} #${PAYROLL_ID} .oa-error,#${SETTINGS_ID} .oa-error{color:#a72b2b}
        `;
        document.head.append(css);
    }
    function openSettings() {
        if (document.getElementById(SETTINGS_ID)) return;
        installModuleStyles();
        const d = el('dialog',{id:SETTINGS_ID,'aria-labelledby':'oa-beta-settings-title'});
        d.append(el('h2',{id:'oa-beta-settings-title'},'Omni Assistant · Beta'),el('p',{class:'oa-muted'},'2.1.0-beta.1 · Настройки хранятся только в этом браузере.'));
        const inputs = {};
        function check(key,label) {const l=el('label');const i=el('input',{type:'checkbox'});i.checked=settings[key];inputs[key]=i;l.append(i,document.createTextNode(label));d.append(l);}
        function field(key,label,choices) {const l=el('label',{},label);const i=choices?el('select'):el('input',{type:'text',inputmode:'decimal',autocomplete:'off',placeholder:'Не задано'});if(choices)for(const [v,t] of choices)i.append(el('option',{value:v},t));i.value=settings[key];inputs[key]=i;l.append(i);d.append(l);}
        check('reviews','Review Assistant');check('payroll','Калькулятор зарплаты');
        d.append(el('hr'),el('h3',{},'Расчёт зарплаты'));
        field('mode','Единица оплаты',[['pair','За пару'],['hour','За 60 минут'],['academic','За 45 минут']]);
        field('rate','Ставка за занятия, ₽');check('includeEvents','Учитывать мероприятия');field('eventRate','Ставка за мероприятия, ₽');field('deduction','Удержания, % (необязательно)');
        const refreshEvent=()=>{inputs.eventRate.disabled=!inputs.includeEvents.checked;};inputs.includeEvents.addEventListener('change',refreshEvent);refreshEvent();
        d.append(el('p',{class:'oa-muted'},'Ставки задаются за выбранную единицу. Для мероприятий можно указать 0, если они не оплачиваются. Расчёт не заменяет расчётный лист.'));
        const status=el('p',{role:'status',class:'oa-error'});d.append(status);
        const actions=el('div',{class:'oa-actions'});
        const close=()=>d.close();
        actions.append(button('Сохранить',()=>{
            const next={};for(const [key,i] of Object.entries(inputs))next[key]=i.type==='checkbox'?i.checked:i.value;
            if ((next.rate.trim() && amount(next.rate)===null) || (next.eventRate.trim() && amount(next.eventRate)===null) || (next.deduction.trim() && amount(next.deduction,100)===null)) {status.textContent='Проверьте ставки (0–10 000 000 ₽) и удержания (0–100%).';return;}
            saveSettings(next); if(!storageAvailable){status.textContent='Настройки применены на эту сессию, но браузер запретил сохранение.';return;}close();
        },true),button('Отмена',close));d.append(actions);
        d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
    }
    function mountNavigation() {
        const menus=[...document.querySelectorAll('ul.main-menu')].filter(visible);
        if(menus.length!==1)return;
        const menu=menus[0], existing=document.getElementById(NAV_ID);
        if(existing?.parentElement===menu)return;
        existing?.remove();installModuleStyles();
        const item=el('li',{id:NAV_ID,class:'bold'}), b=button('',e=>{e.preventDefault();e.stopPropagation();openSettings();});
        b.setAttribute('title','Настройки Omni Assistant');b.setAttribute('aria-label','Настройки Omni Assistant');
        b.append(el('span',{class:'oa-nav-icon','aria-hidden':'true'},'⚙'),el('span',{class:'oa-nav-label'},'Omni Assistant'));
        item.append(b);menu.append(item);
    }
    function readReport(root) {
        const found={};
        for(const table of root.querySelectorAll('.pairs_counter > table.groups-table')) {
            const shown=visible(table);
            const heads=[...table.querySelectorAll('thead th')].map(t=>normalize(t.textContent));
            if(heads.length!==3||heads[1]!=='Пар'||heads[2]!=='Часов')continue;
            const key=heads[0]==='Предмет'?'lessons':heads[0]==='Событие'?'events':null;
            if(!key || (!shown && key==='lessons'))continue;
            if(Object.hasOwn(found,key))return null;
            const rows=[...table.querySelectorAll('tbody > tr')].map(r=>[...r.cells].map(c=>normalize(c.textContent)));
            found[key]=parseSummary(rows);
            if(!found[key] || (!shown && (found[key].pairs!==0 || found[key].minutes!==0)))return null;
        }
        // Require both summaries; hidden zero-event summary is legitimate in the supplied HTML.
        // Missing summaries are not treated as zero during asynchronous loading.
        if(!found.lessons || !found.events)return null;
        return {lessons:found.lessons,events:found.events};
    }
    const rub = n=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:2}).format(n);
    const duration = n=>`${Math.floor(n/60)} ч ${n%60} мин`;
    let lastPayrollKey='';
    function reconcilePayroll() {
        const root=settings.payroll&&/^#\/report(?:[/?&]|$)/.test(location.hash)?oneVisible(document,'#report'):null;
        let panel=document.getElementById(PAYROLL_ID);
        if(!root){panel?.remove();lastPayrollKey='';return;}
        const target=root.querySelector('.over-table-header');
        if(!target){panel?.remove();lastPayrollKey='';return;}
        if(!panel||panel.parentElement!==root){panel?.remove();installModuleStyles();panel=el('section',{id:PAYROLL_ID,'aria-label':'Калькулятор зарплаты'});target.after(panel);lastPayrollKey='';}
        const report=readReport(root);
        const selectText=key=>normalize(root.querySelector(`md-select[ng-model="data.${key}"] md-select-value .md-text`)?.textContent);
        const filter=normalize(root.querySelector('.over-table-header a.active')?.textContent)||'Текущий фильтр';
        const period=[selectText('month'),selectText('year')].filter(Boolean).join(' ');
        const signature=JSON.stringify([report,settings,period,filter]);if(signature===lastPayrollKey)return;lastPayrollKey=signature;
        panel.replaceChildren(el('h3',{},'Калькулятор зарплаты'),el('p',{class:'oa-muted'},`${period||'Выбранный период'} · ${filter} · по данным отображаемого отчёта`));
        if(report){
            const grid=el('div',{class:'oa-pay-grid'});
            const stat=(label,value)=>{const box=el('div',{class:'oa-stat'});box.append(el('span',{class:'oa-muted'},label),el('strong',{},value));grid.append(box);};
            stat('Занятия',`${report.lessons.pairs} пар`);stat('Отчитанное время',duration(report.lessons.minutes));stat('Мероприятия',`${report.events.pairs} пар · ${duration(report.events.minutes)}`);
            const calc=estimatePayroll(report.lessons,report.events,settings);
            if(!calc.error){stat('Начисление за занятия',rub(calc.lessonPay));if(settings.includeEvents)stat('За мероприятия',rub(calc.eventPay));stat('Оценка до удержаний',rub(calc.gross));if(Number(settings.deduction)>0)stat('После заданных удержаний',rub(calc.net));}
            panel.append(grid);if(calc.error)panel.append(el('p',{class:'oa-error',role:'status'},calc.error));
        } else panel.append(el('p',{class:'oa-muted',role:'status'},'Нет согласованных итогов отчёта. Дождитесь загрузки или выберите другой период.'));
        panel.append(el('p',{class:'oa-muted'},'Это ориентировочная сумма, а не расчётный лист. Фильтры Omni ограничивают выборку; после их смены дождитесь обновления таблиц. Доплаты, штрафы и фактические удержания автоматически не учитываются.'),button('Настройки ставки',openSettings));
    }

    let scheduled = false;
    function reconcile() {
        scheduled = false;
        mountNavigation();
        reconcilePayroll();
        const ctx = OmniAdapter.context();
        if (active && (!OmniAdapter.same(active.ctx, ctx) || !active.panel.isConnected || (active.ctx.field && ctx?.field && active.ctx.field !== ctx.field))) {
            active.panel.remove(); active = null;
        }
        if (ctx && !active) {
            document.getElementById(PANEL_ID)?.remove();
            mount(ctx);
        } else if (active) {
            if (!active.ctx.field && ctx.field) active.ctx.field = ctx.field;
            active.sync();
        }
    }
    function schedule() {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(reconcile);
    }
    // Reconcile after DOM updates even when the name did not change (issue #2).
    const observer = new MutationObserver(records => {
        if (records.some(r => !active?.panel.contains(r.target) && !(r.target.nodeType === 1 ? r.target : r.target.parentElement)?.closest('#'+SETTINGS_ID+', #'+PAYROLL_ID+', #'+NAV_ID))) schedule();
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'disabled', 'readonly', 'maxlength', 'aria-hidden', 'aria-label'] });
    window.addEventListener('hashchange', schedule);
    window.addEventListener('popstate', schedule);
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('storage', e => { if(e.key===SETTINGS_KEY){settings=loadSettings();schedule();} });
    document.addEventListener('input', e => { if (!active?.panel.contains(e.target)) schedule(); }, true);
    schedule();
})();
