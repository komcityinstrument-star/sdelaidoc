let activeCategory = 'Все';
let currentTemplate = null;
let formData = {};
let viewMode = 'grid';
let selectedTariff = 'single';
let pendingExportType = 'doc';
const PAID_DOCS_STORAGE_KEY = 'sdelaidoc_paid_docs_v1';

function getPaidTemplatesSet() {
    try {
        const raw = localStorage.getItem(PAID_DOCS_STORAGE_KEY);
        if (!raw) return new Set();
        const data = JSON.parse(raw);
        const now = Date.now();
        const validIds = Object.keys(data).filter(id => Number(data[id]) > now);
        return new Set(validIds);
    } catch (e) {
        return new Set();
    }
}

function markTemplatesAsPaid(idsArray) {
    try {
        const raw = localStorage.getItem(PAID_DOCS_STORAGE_KEY);
        const data = raw ? JSON.parse(raw) : {};
        const expiresAt = Date.now() + 24 * 60 * 60 * 1000;
        idsArray.forEach(id => { data[id] = expiresAt; });
        localStorage.setItem(PAID_DOCS_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
}

let paidTemplatesSession = getPaidTemplatesSet();
const PROFILE_STORAGE_KEY = 'sdelaidoc_user_profile_v1';
const SUB_STORAGE_KEY = 'sdelaidoc_pro_sub_until_v1';
const DEFAULT_TITLE = 'SdelaiDoc — Сделай документ за 2 минуты';
const DEFAULT_DESC = 'Онлайн-конструктор юридических и бытовых документов SdelaiDoc: заполните форму и скачайте готовый файл в формате Word или PDF за 2 минуты.';

const SVG_ATTR = 'width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

const CATEGORY_ICONS = {
    'Все': `<svg ${SVG_ATTR}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
    'Авто и транспорт': `<svg ${SVG_ATTR}><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>`,
    'Недвижимость': `<svg ${SVG_ATTR}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
    'Финансы и займы': `<svg ${SVG_ATTR}><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
    'Бизнес и услуги': `<svg ${SVG_ATTR}><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`,
    'Работа и кадры': `<svg ${SVG_ATTR}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>`,
    'Права потребителей': `<svg ${SVG_ATTR}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
    'Семья и имущество': `<svg ${SVG_ATTR}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    'ЖКХ и дом': `<svg ${SVG_ATTR}><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="9" y1="6" x2="9.01" y2="6"/><line x1="15" y1="6" x2="15.01" y2="6"/><line x1="9" y1="10" x2="9.01" y2="10"/><line x1="15" y1="10" x2="15.01" y2="10"/><line x1="9" y1="14" x2="9.01" y2="14"/><line x1="15" y1="14" x2="15.01" y2="14"/><path d="M9 22v-4h6v4"/></svg>`,
    'Покупки и быт': `<svg ${SVG_ATTR}><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    'Планеры, списки и здоровье': `<svg ${SVG_ATTR}><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    'Бланки, доверенности и согласия': `<svg ${SVG_ATTR}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15l2 2 4-4"/></svg>`,
    'Суд, приставы и госорганы': `<svg ${SVG_ATTR}><path d="M12 3v18"/><path d="M8 21h8"/><path d="M5 7h14"/><path d="M5 7l-3 7h6l-3-7z"/><path d="M19 7l-3 7h6l-3-7z"/></svg>`
   
};

function val(value, fallback) {
    if (value && value.trim() !== '') {
        return `<span class="filled-val">${escapeHtml(value)}</span>`;
    }
    return `<span class="placeholder-val">[${fallback}]</span>`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getSavedProfile() {
    try {
        const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

function hasProfileData(p) {
    if (!p) return false;
    return Boolean(p.city || p.fio || p.passport || p.address || p.phone);
}

function updateProfileWidget() {
    const p = getSavedProfile();
    const statusEl = document.getElementById('profile-widget-status');
    if (!statusEl) return;
    statusEl.textContent = hasProfileData(p) ? (p.fio || p.city || 'Реквизиты сохранены') : 'Не заполнены';
}

function hasActiveSubscription() {
    const until = Number(localStorage.getItem(SUB_STORAGE_KEY) || 0);
    return until > Date.now();
}

function updateSubscriptionBadge() {
    const badge = document.getElementById('pro-status-badge');
    if (!badge) return;
    if (hasActiveSubscription()) {
        const until = new Date(Number(localStorage.getItem(SUB_STORAGE_KEY)));
        badge.textContent = `PRO Безлимит до ${until.toLocaleDateString('ru-RU')}`;
        badge.style.display = 'block';
    } else {
        badge.style.display = 'none';
    }
}

function getSavedDraftIds() {
    const ids = [];
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('sdelaidoc_draft_')) {
                const raw = localStorage.getItem(key);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    const hasText = Object.values(parsed).some(v => typeof v === 'string' && v.trim() !== '');
                    if (hasText) {
                        ids.push(key.replace('sdelaidoc_draft_', ''));
                    }
                }
            }
        }
    } catch (e) {}
    return ids;
}

function updateMyDocsCounter() {
    const countEl = document.getElementById('my-docs-count');
    if (countEl) {
        countEl.textContent = getSavedDraftIds().length;
    }
    const myDocsBtn = document.getElementById('nav-my-docs-btn');
    if (myDocsBtn) {
        myDocsBtn.classList.toggle('active', activeCategory === 'Мои документы');
    }
}

function deleteDraft(event, id) {
    event.stopPropagation();
    try {
        localStorage.removeItem('sdelaidoc_draft_' + id);
    } catch (e) {}
    updateMyDocsCounter();
    renderCatalog();
}

const TEMPLATE_ALIASES = {
    'child-travel-consent': 'child-travel-consent-rf',
    'goods-poa': 'goods-pickup-poa',
    'general-poa': 'general-rep-poa',
    'pd-consent': 'personal-data-consent',
    'jkh-recalculation': 'zhku-recalculation',
    'dtp-receipt': 'minor-dtp-receipt'
};

function initCategories() {
        const seenIds = new Set();
    for (let i = TEMPLATES.length - 1; i >= 0; i--) {
        if (seenIds.has(TEMPLATES[i].id) || TEMPLATE_ALIASES[TEMPLATES[i].id]) {
            TEMPLATES.splice(i, 1);
        } else {
            seenIds.add(TEMPLATES[i].id);
        }
    }
    const total = TEMPLATES.length;
    const heroCount = document.getElementById('hero-templates-count');
    const tariffCount = document.getElementById('tariff-templates-count');
    const paywallCount = document.getElementById('paywall-templates-count');
    if (heroCount) heroCount.textContent = total;
    if (tariffCount) tariffCount.textContent = total;
    if (paywallCount) paywallCount.textContent = total;
    const faqCount = document.getElementById('faq-templates-count');
    if (faqCount) faqCount.textContent = total;


    const counts = { 'Все': total };
    TEMPLATES.forEach(t => {
        counts[t.category] = (counts[t.category] || 0) + 1;
    });

    const categories = Object.keys(counts);
    const container = document.getElementById('category-filters');
    container.innerHTML = categories.map(cat => {
        const icon = CATEGORY_ICONS[cat] || CATEGORY_ICONS['Все'];
        return `
            <div class="nav-cat-item ${cat === activeCategory ? 'active' : ''}" onclick="setCategory('${cat}')">
                <span class="nav-cat-label">
                    <span class="nav-cat-icon">${icon}</span>
                    <span>${cat}</span>
                </span>
                <span class="nav-cat-badge">${counts[cat]}</span>
            </div>
        `;
    }).join('');
}

function setCategory(cat) {
    activeCategory = cat;
    const heading = document.getElementById('current-category-heading');
    if (heading) {
        heading.textContent = cat === 'Все' ? 'Все шаблоны документов' : cat;
    }
    const sidebar = document.getElementById('main-nav-sidebar');
    const backdrop = document.getElementById('mobile-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('open');

    initCategories();
    renderCatalog();
}

function setViewMode(mode) {
    viewMode = mode;
    const grid = document.getElementById('templates-grid');
    grid.className = `templates-container ${mode}-mode`;
    document.getElementById('view-grid-btn').classList.toggle('active', mode === 'grid');
    document.getElementById('view-list-btn').classList.toggle('active', mode === 'list');
}

function renderCatalog() {
    updateMyDocsCounter();
    const query = document.getElementById('search-input').value.toLowerCase();
    const grid = document.getElementById('templates-grid');
    const savedIds = getSavedDraftIds();

    const filtered = TEMPLATES.filter(t => {
        const matchCat = activeCategory === 'Мои документы'
            ? savedIds.includes(t.id)
            : (activeCategory === 'Все' || t.category === activeCategory);

        const helpText = (typeof DOC_HELPS !== 'undefined' && DOC_HELPS[t.id]) ? DOC_HELPS[t.id].toLowerCase() : '';
        const matchQuery = t.title.toLowerCase().includes(query) ||
                           t.desc.toLowerCase().includes(query) ||
                           t.category.toLowerCase().includes(query) ||
                           helpText.includes(query);
        return matchCat && matchQuery;
    });

    if (activeCategory === 'Мои документы' && filtered.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; background: #fff; border: 1px dashed var(--border); border-radius: 14px; padding: 32px; text-align: center; color: var(--text-muted);">
                <h3 style="color: var(--text-dark); margin-bottom: 8px;">У вас пока нет сохранённых черновиков</h3>
                <p style="font-size: 0.9rem; margin-bottom: 16px;">Откройте любой шаблон и начните заполнять поля — документ автоматически сохранится здесь для быстрого повтора в будущем.</p>
                <button class="btn btn-primary btn-sm" onclick="setCategory('Все')">Перейти в каталог шаблонов →</button>
            </div>
        `;
        return;
    }

    const clockIcon = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

    grid.innerHTML = filtered.map(t => {
        const isDraft = savedIds.includes(t.id);
        const draftBadge = isDraft ? `<span style="background:#fef3c7; color:#b45309; padding:2px 8px; border-radius:6px; font-size:0.7rem; font-weight:700;">Черновик</span>` : '';
        const deleteBtn = (activeCategory === 'Мои документы')
            ? `<button type="button" class="btn btn-sm btn-danger" style="padding:3px 8px; font-size:0.72rem;" onclick="deleteDraft(event, '${t.id}')" title="Удалить черновик">✕ Удалить</button>`
            : '';

        return `
            <div class="template-card" onmouseenter="showDocHelp('${t.id}')" onclick="openEditor('${t.id}')">
                <div class="card-main">
                    <div class="card-meta-top">
                        <div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                            <span class="badge-pill">${t.category}</span>
                            ${draftBadge}
                        </div>
                        ${deleteBtn || `<span class="card-time">${clockIcon} ~2 мин</span>`}
                    </div>
                    <div>
                        <h3>${t.title}</h3>
                        <p>${t.desc}</p>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function showDocHelp(id) {
    const t = TEMPLATES.find(item => item.id === id);
    const panel = document.getElementById('doc-help-panel');
    if (!t || !panel) return;

    const fullText = (typeof DOC_HELPS !== 'undefined' && DOC_HELPS[t.id]) || t.help || t.desc;
    const fieldsHtml = t.fields.map(f => `<li>${f.label}</li>`).join('');

    panel.classList.add('active');
    panel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
            <span class="badge-pill">${t.category}</span>
            <span style="font-size:0.75rem; color:#059669; font-weight:700;">✓ Проверено: 21.12.2026</span>
        </div>
        <h3>${t.title}</h3>
        <p class="help-desc">${escapeHtml(fullText)}</p>
        <div style="font-size:0.74rem; color:#64748b; background:#f8fafc; border-left:2px solid #cbd5e1; padding:6px 10px; border-radius:4px; margin-bottom:14px;">
            Материал носит справочный характер и не является индивидуальной юридической консультацией.
        </div>
        <div class="help-fields-title">Что понадобится для заполнения:</div>
        <ul class="help-fields-list">${fieldsHtml}</ul>
        <button class="btn btn-primary" style="width: 100%; justify-content: center;" onclick="openEditor('${t.id}')">
            Открыть конструктор →
        </button>
    `;
}
const DEAL_BUNDLES = [
    {
        id: 'bundle-auto-sell',
        title: 'Пакет «Продажа / покупка авто» (3 документа)',
        desc: 'Полный комплект для безопасной сделки в ГИБДД без штрафов и споров:',
        items: ['dkp-auto', 'car-handover-act', 'stop-car-reg']
    },
    {
        id: 'bundle-flat-rent',
        title: 'Пакет «Сдача / аренда квартиры» (3 документа)',
        desc: 'Защищает собственника и жильца при заезде, оплате и выезде:',
        items: ['rent-flat', 'flat-act', 'rent-termination-agreement']
    },
    {
        id: 'bundle-flat-buy',
        title: 'Пакет «Покупка / продажа квартиры» (3 документа)',
        desc: 'Обязательный набор для Росреестра, налогового вычета и приёмки ключей:',
        items: ['dkp-flat-rosreestr', 'flat-money-receipt', 'flat-sale-handover-act']
    },
    {
        id: 'bundle-services',
        title: 'Пакет «Услуги и работа с самозанятым» (3 документа)',
        desc: 'Оформление заказа, закрытие работ и защита данных клиента:',
        items: ['service-contract', 'act-work', 'personal-data-consent']
    },
    {
        id: 'bundle-flooding',
        title: 'Пакет «Залив квартиры» (3 документа)',
        desc: 'Фиксация протечки, досудебное требование и расписка при мирном расчёте:',
        items: ['flooding-act', 'flooding-damage-claim', 'no-claims-receipt']
    }
];

function getBundleForTemplate(templateId) {
    return DEAL_BUNDLES.find(b => b.items.includes(templateId)) || null;
}

function openEditor(id, updateHash = true) {
    const targetId = TEMPLATE_ALIASES[id] || id;
    const found = TEMPLATES.find(t => t.id === targetId);
    if (!found) {
        showCatalog(false);
        return;
    }

    currentTemplate = found;
    try {
        const savedDraft = localStorage.getItem('sdelaidoc_draft_' + found.id);
        formData = savedDraft ? JSON.parse(savedDraft) : {};
    } catch (e) {
        formData = {};
    }

    if (updateHash) {
        history.pushState(null, '', `#${found.id}`);
    }

    document.title = `${found.title} — заполнить и скачать онлайн | SdelaiDoc`;
    const metaDesc = document.getElementById('meta-desc');
    if (metaDesc) metaDesc.setAttribute('content', `${found.title}: ${found.desc} Заполните онлайн и скачайте готовый файл.`);

    const mobHeader = document.getElementById('mobile-header');
    if (mobHeader) mobHeader.style.display = 'none';

    document.getElementById('main-nav-sidebar').style.display = 'none';
    document.getElementById('page-wrapper').style.display = 'none';
    document.getElementById('editor-view').style.display = 'flex';
    switchMobileEditorTab('form');

    document.getElementById('active-cat-badge').textContent = currentTemplate.category;
    document.getElementById('active-doc-title').textContent = currentTemplate.title;

    const autofillBtn = document.getElementById('autofill-btn');
    if (autofillBtn) {
        autofillBtn.style.display = hasProfileData(getSavedProfile()) ? 'inline-flex' : 'none';
    }

    const seoBox = document.getElementById('seo-doc-info');
    if (seoBox) {
        const fullText = (typeof DOC_HELPS !== 'undefined' && DOC_HELPS[found.id]) || found.desc;
        seoBox.innerHTML = `
            <span class="badge-pill">Юридическая памятка</span>
            <h3>${found.title}</h3>
            <p class="help-desc">${fullText}</p>
            <div class="expert-guide-box">
                <div class="expert-guide-title">Как заполнить без ошибок</div>
                <ul class="expert-guide-list">
                    <li>Нажимайте «+ Вставить пример» над сложными полями, чтобы взять готовую заготовку и отредактировать её.</li>
                    <li>Если вы купили <strong>Пакет сделки (99 ₽)</strong>, после скачивания первого файла просто переключайтесь между остальными документами в зелёной плашке слева — они откроются для скачивания без повторной оплаты.</li>
                    <li>Проверьте даты, суммы прописью и паспортные данные без опечаток.</li>
                    <li>Убедитесь, что на листе А4 не осталось жёлтых незаполненных блоков.</li>
                </ul>
            </div>
        `;
    }

    const activeBundle = getBundleForTemplate(found.id);
    let bundleBannerHtml = '';
    if (activeBundle) {
        const boxSvg = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>';
        const o = '\x3C';
        const pillsHtml = activeBundle.items.map(itemId => {
            const tpl = TEMPLATES.find(t => t.id === itemId);
            if (!tpl) return '';
            const isCurrent = itemId === found.id;
            const shortName = tpl.title.split('(')[0].trim();
            const cls = isCurrent ? 'bundle-pill-btn active' : 'bundle-pill-btn';
            const clickAttr = isCurrent ? '' : ` onclick="openEditor('${itemId}')"`;
            const mark = isCurrent ? '✓ ' : '';
            return `${o}button type="button" class="${cls}"${clickAttr}>${mark}${shortName}${o}/button>`;
        }).join('');

        const isBundlePaid = hasActiveSubscription() || activeBundle.items.every(itemId => paidTemplatesSession.has(itemId));
        const bundleActionHtml = isBundlePaid
            ? `<div style="margin-top: 10px; padding: 7px 10px; background: #dcfce7; color: #166534; border-radius: 8px; font-size: 0.78rem; font-weight: 700; text-align: center;">✓ Комплект оплачен — скачивайте любой из 3 файлов выше</div>`
            : `${o}button type="button" class="btn btn-primary btn-sm" style="width: 100%; justify-content: center; margin-top: 10px;" onclick="requestBundlePurchase()">Открыть доступ ко всем 3 документам за 99 ₽ →${o}/button>`;

        bundleBannerHtml = `
            <div class="deal-bundle-box">
                <div class="deal-bundle-title">${boxSvg} ${activeBundle.title} — 99 ₽</div>
                <div class="deal-bundle-sub">${activeBundle.desc}</div>
                <div class="deal-bundle-pills">${pillsHtml}</div>
                ${bundleActionHtml}
            </div>
        `;
    }

    const formContainer = document.getElementById('dynamic-form');
    formContainer.innerHTML = bundleBannerHtml + currentTemplate.fields.map(f => {
        const isLong = f.placeholder.length > 48;
        const canInsert = f.placeholder.length > 18 && !f.placeholder.includes('...');
        const isMoneyField = /price|amount|sum|deposit|salary|cost|debt/i.test(f.key) || /сумма|цена|стоимость|депозит|залог|плата|оклад/i.test(f.label);
        const o = '\x3C';
        const moneyBtn = isMoneyField
            ? `${o}button type="button" class="insert-sample-btn" onclick="convertFieldToWords('${f.key}')" title="Перевести введённое число в текст прописью">Прописью${o}/button>`
            : '';
        const insertBtn = canInsert
            ? `${o}button type="button" class="insert-sample-btn" onclick="insertFieldSample('${f.key}')">+ Вставить пример${o}/button>`
            : '';
        const actionBtns = (moneyBtn || insertBtn) ? `<div style="display:flex; gap:6px; flex-wrap:wrap;">${moneyBtn}${insertBtn}</div>` : '';

        const savedVal = escapeHtml(formData[f.key] || '');
        const controlHtml = isLong
            ? `<textarea id="input-${f.key}" placeholder="${f.placeholder}" oninput="updateField('${f.key}', this.value)">${savedVal}</textarea>`
            : `<input type="text" id="input-${f.key}" value="${savedVal}" placeholder="${f.placeholder}" oninput="updateField('${f.key}', this.value)">`;

        return `
            <div class="field-group">
                <div class="field-header-row">
                    <div class="field-label">${f.label}</div>
                    ${actionBtns}
                </div>
                ${controlHtml}
            </div>
        `;
    }).join('');

    updatePreview();
}

function insertFieldSample(key) {
    if (!currentTemplate) return;
    const field = currentTemplate.fields.find(f => f.key === key);
    const inputEl = document.getElementById(`input-${key}`);
    if (!field || !inputEl) return;

    inputEl.value = field.placeholder;
    updateField(key, field.placeholder);
    inputEl.focus();
}

function numberToWordsRu(num) {
    const n = Math.floor(Math.abs(Number(num)));
    if (!Number.isFinite(n) || n === 0) return 'Ноль рублей 00 копеек';
    if (n > 999999999999) return `${n.toLocaleString('ru-RU')} рублей 00 копеек`;

    const units = [
        ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'],
        ['', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять']
    ];
    const teens = ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'];
    const tens = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'];
    const hundreds = ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'];
    const forms = [
        ['рубль', 'рубля', 'рублей', 0],
        ['тысяча', 'тысячи', 'тысяч', 1],
        ['миллион', 'миллиона', 'миллионов', 0],
        ['миллиард', 'миллиарда', 'миллиардов', 0]
    ];

    function getForm(val, f) {
        const mod100 = val % 100;
        const mod10 = val % 10;
        if (mod100 > 10 && mod100 < 20) return f[2];
        if (mod10 === 1) return f[0];
        if (mod10 >= 2 && mod10 <= 4) return f[1];
        return f[2];
    }

    let words = [];
    let temp = n;
    let rank = 0;

    while (temp > 0 || rank === 0) {
        const part = temp % 1000;
        temp = Math.floor(temp / 1000);
        const f = forms[rank];
        const gender = f[3];

        if (part > 0) {
            const partWords = [];
            const h = Math.floor(part / 100);
            const t = Math.floor((part % 100) / 10);
            const u = part % 10;

            if (h > 0) partWords.push(hundreds[h]);
            if (t === 1) {
                partWords.push(teens[u]);
            } else {
                if (t > 1) partWords.push(tens[t]);
                if (u > 0) partWords.push(units[gender][u]);
            }
            partWords.push(getForm(part, f));
            words.unshift(partWords.join(' '));
        } else if (rank === 0) {
            words.unshift(getForm(n, f));
        }
        rank++;
    }

    const sentence = words.join(' ').trim();
    const capitalized = sentence.charAt(0).toUpperCase() + sentence.slice(1);
    const formattedNum = n.toLocaleString('ru-RU');
    return `${formattedNum} (${capitalized}) 00 копеек`;
}

function convertFieldToWords(key) {
    const inputEl = document.getElementById(`input-${key}`);
    if (!inputEl) return;

    const rawDigits = inputEl.value.replace(/\s+/g, '').match(/\d+/);
    if (!rawDigits) {
        inputEl.focus();
        return;
    }

    const result = numberToWordsRu(rawDigits[0]);
    inputEl.value = result;
    updateField(key, result);
}


function applyProfileToForm() {
    const p = getSavedProfile();
    if (!currentTemplate || !hasProfileData(p)) return;

    const role = p.role || 'party1';
    const today = new Date().toLocaleDateString('ru-RU');
    const fullIdentity = [
        p.fio,
        p.passport ? `паспорт: ${p.passport}` : '',
        p.address ? `адрес: ${p.address}` : '',
        p.phone ? `тел.: ${p.phone}` : ''
    ].filter(Boolean).join(', ');

    const fioAndPass = [
        p.fio,
        p.passport ? `паспорт: ${p.passport}` : ''
    ].filter(Boolean).join(', ');

    const PARTY1_FIO = ['seller', 'landlord', 'lender', 'owner', 'donor', 'principal', 'disclosing', 'executor'];
    const PARTY1_PASS = ['sellerpass', 'landlordpass', 'lenderpass', 'ownerpass', 'donorpass', 'principalpass'];
    const PARTY2_FIO = ['buyer', 'tenant', 'borrower', 'donee', 'agent', 'receiving', 'customer', 'client'];
    const PARTY2_PASS = ['buyerpass', 'tenantpass', 'borrowerpass', 'doneepass', 'agentpass'];

    currentTemplate.fields.forEach(f => {
        const k = f.key.toLowerCase();
        const lbl = f.label.toLowerCase();
        let valToSet = '';

        if (k === 'city' && p.city) {
            valToSet = p.city;
        } else if ((k === 'date' || k === 'signdate' || k === 'claimdate') && !formData[f.key]) {
            valToSet = today;
        } else if (lbl.includes('от кого') || lbl.includes('заявитель') || lbl.includes('субъект пдн') || lbl.includes('взыскатель') || lbl.includes('должник')) {
            valToSet = fullIdentity || p.fio;
        } else if (role === 'party1') {
            if (PARTY1_PASS.includes(k) && p.passport) {
                valToSet = p.passport;
            } else if (PARTY1_FIO.includes(k)) {
                valToSet = (lbl.includes('паспорт') && lbl.includes('адрес'))
                    ? (fullIdentity || p.fio)
                    : (lbl.includes('паспорт') ? (fioAndPass || p.fio) : (p.fio || ''));
            }
        } else if (role === 'party2') {
            if (PARTY2_PASS.includes(k) && p.passport) {
                valToSet = p.passport;
            } else if (PARTY2_FIO.includes(k)) {
                valToSet = (lbl.includes('паспорт') && lbl.includes('адрес'))
                    ? (fullIdentity || p.fio)
                    : (lbl.includes('паспорт') ? (fioAndPass || p.fio) : (p.fio || ''));
            }
        }

        if (valToSet) {
            formData[f.key] = valToSet;
            const inputEl = document.getElementById(`input-${f.key}`);
            if (inputEl) inputEl.value = valToSet;
        }
    });

    try {
        localStorage.setItem('sdelaidoc_draft_' + currentTemplate.id, JSON.stringify(formData));
    } catch (e) {}

    updatePreview();

    const btn = document.getElementById('autofill-btn');
    if (btn) {
        const oldHtml = btn.innerHTML;
        btn.textContent = 'Реквизиты подставлены ✓';
        setTimeout(() => { btn.innerHTML = oldHtml; }, 1800);
    }
}

function openProfileModal() {
    const p = getSavedProfile() || {};
    const container = document.getElementById('profile-fields-container');
    if (container && container.innerHTML.trim() === '') {
        const o = '\x3C';
        const fields = [
            { id: 'prof-city', label: 'Город по умолчанию', ph: 'г. Калининград' },
            { id: 'prof-fio', label: 'Ваши ФИО полностью', ph: 'Иванов Иван Иванович' },
            { id: 'prof-passport', label: 'Паспортные данные (серия, номер, кем и когда выдан)', ph: '2700 123456, выдан УМВД России по...' },
            { id: 'prof-address', label: 'Адрес регистрации / проживания', ph: 'г. Калининград, ул. Ленина, д. 10, кв. 5' },
            { id: 'prof-phone', label: 'Контактный телефон', ph: '+7 (900) 000-00-00' }
        ];
        const roleHtml = `
            <div class="field-group">
                <div class="field-label">Ваша роль в договорах (чтобы не заполнять обе стороны)</div>
                ${o}select id="prof-role" style="width:100%; padding:9px 12px; border:1px solid #cbd5e1; border-radius:9px; font-size:0.88rem; background:#fff;">
                    ${o}option value="party1">Сторона 1: Продавец / Наймодатель / Займодавец / Исполнитель${o}/option>
                    ${o}option value="party2">Сторона 2: Покупатель / Наниматель / Заёмщик / Заказчик${o}/option>
                ${o}/select>
            </div>
        `;
        container.innerHTML = roleHtml + fields.map(f => `
            <div class="field-group">
                <div class="field-label">${f.label}</div>
                ${o}input type="text" id="${f.id}" placeholder="${f.ph}">
            </div>
        `).join('');
    }

    const roleEl = document.getElementById('prof-role');
    if (roleEl) roleEl.value = p.role || 'party1';
    document.getElementById('prof-city').value = p.city || '';
    document.getElementById('prof-fio').value = p.fio || '';
    document.getElementById('prof-passport').value = p.passport || '';
    document.getElementById('prof-address').value = p.address || '';
    document.getElementById('prof-phone').value = p.phone || '';
    document.getElementById('profile-modal').style.display = 'flex';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

function closeModalOnBg(e, id) {
    if (e.target.id === id) {
        closeModal(id);
    }
}

function saveProfileData() {
    const profile = {
        role: document.getElementById('prof-role') ? document.getElementById('prof-role').value : 'party1',
        city: document.getElementById('prof-city').value.trim(),
        fio: document.getElementById('prof-fio').value.trim(),
        passport: document.getElementById('prof-passport').value.trim(),
        address: document.getElementById('prof-address').value.trim(),
        phone: document.getElementById('prof-phone').value.trim()
    };

    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    updateProfileWidget();
    closeModal('profile-modal');

    const autofillBtn = document.getElementById('autofill-btn');
    if (autofillBtn && currentTemplate) {
        autofillBtn.style.display = hasProfileData(profile) ? 'inline-flex' : 'none';
    }
}

function clearAllLocalData() {
    if (!confirm('Удалить ваши сохранённые реквизиты и все черновики документов из памяти этого браузера?')) return;
    try {
        Object.keys(localStorage).forEach(k => {
            if (k.startsWith('sdelaidoc_') || k === PROFILE_STORAGE_KEY) {
                localStorage.removeItem(k);
            }
        });
    } catch (e) {}
    clearProfileData();
    updateMyDocsCounter();
    if (activeCategory === 'Мои документы') renderCatalog();
    closeModal('profile-modal');
}

function clearProfileData() {
    localStorage.removeItem(PROFILE_STORAGE_KEY);
    document.getElementById('prof-city').value = '';
    document.getElementById('prof-fio').value = '';
    document.getElementById('prof-passport').value = '';
    document.getElementById('prof-address').value = '';
    document.getElementById('prof-phone').value = '';

    updateProfileWidget();
    const autofillBtn = document.getElementById('autofill-btn');
    if (autofillBtn) autofillBtn.style.display = 'none';
    closeModal('profile-modal');
}

function updateField(key, value) {
    formData[key] = value;
    try {
        if (currentTemplate) {
            localStorage.setItem('sdelaidoc_draft_' + currentTemplate.id, JSON.stringify(formData));
            updateMyDocsCounter();
        }
    } catch (e) {}
    updatePreview();
}

function updatePreview() {
    if (!currentTemplate) return;
    const brandFooter = '<div class="doc-brand-watermark" style="margin-top: 120px; padding-top: 8px; border-top: 1px dashed #cbd5e1; text-align: right; font-family: Arial, sans-serif; font-size: 8.5pt; color: #94a3b8;">Сформировано в SdelaiDoc.ru — Сделай документ за 2 минуты</div>';
    document.getElementById('document-preview').innerHTML = currentTemplate.render(formData) + brandFooter;
}

function showCatalog(updateHash = true) {
    if (updateHash && window.location.hash) {
        history.pushState(null, '', window.location.pathname + window.location.search);
    }

    document.title = DEFAULT_TITLE;
    const metaDesc = document.getElementById('meta-desc');
    if (metaDesc) metaDesc.setAttribute('content', DEFAULT_DESC);

    const searchInput = document.getElementById('search-input');
    if (searchInput) searchInput.value = '';
    setCategory('Все');

    const mobHeader = document.getElementById('mobile-header');
    if (mobHeader) mobHeader.style.display = '';

    document.getElementById('main-nav-sidebar').style.display = 'flex';
    document.getElementById('page-wrapper').style.display = 'flex';
    document.getElementById('editor-view').style.display = 'none';
    currentTemplate = null;
}

function copyTemplateLink() {
    const url = window.location.href;
    const showSuccess = () => {
        const btn = document.getElementById('copy-link-btn');
        if (!btn) return;
        const oldHtml = btn.innerHTML;
        btn.textContent = '✓';
        setTimeout(() => { btn.innerHTML = oldHtml; }, 1800);
    };

    const fallbackCopy = () => {
        const tempInput = document.createElement('textarea');
        tempInput.value = url;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
            document.execCommand('copy');
            showSuccess();
        } catch (err) {
            prompt('Скопируйте ссылку на документ вручную:', url);
        }
        document.body.removeChild(tempInput);
    };

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(showSuccess).catch(fallbackCopy);
    } else {
        fallbackCopy();
    }
}

function requestBundlePurchase() {
    if (!currentTemplate) return;
    pendingExportType = 'doc';

    if (hasActiveSubscription() || paidTemplatesSession.has(currentTemplate.id)) {
        executeExport();
        return;
    }

    document.getElementById('pay-agree-checkbox').checked = false;
    const bundle = getBundleForTemplate(currentTemplate.id);
    const bundleCard = document.getElementById('tariff-bundle');
    if (bundleCard && bundle) {
        bundleCard.style.display = 'block';
        document.getElementById('bundle-tariff-name').textContent = bundle.title.replace('Пакет ', '');
    }

    selectTariff('bundle');
    togglePayButton();
    document.getElementById('paywall-modal').style.display = 'flex';
}

function requestExport(type) {
    if (!currentTemplate) return;
    pendingExportType = type;

    if (hasActiveSubscription() || paidTemplatesSession.has(currentTemplate.id)) {
        executeExport();
        return;
    }

    document.getElementById('pay-agree-checkbox').checked = false;
    const bundle = getBundleForTemplate(currentTemplate.id);
    const bundleCard = document.getElementById('tariff-bundle');
    if (bundleCard) {
        if (bundle) {
            bundleCard.style.display = 'block';
            document.getElementById('bundle-tariff-name').textContent = bundle.title.replace('Пакет ', '');
        } else {
            bundleCard.style.display = 'none';
        }
    }

    selectTariff('single');
    togglePayButton();
    document.getElementById('paywall-modal').style.display = 'flex';
}

function selectTariff(tariff) {
    selectedTariff = tariff;
    document.getElementById('tariff-single').classList.toggle('selected', tariff === 'single');
    const bundleEl = document.getElementById('tariff-bundle');
    if (bundleEl) bundleEl.classList.toggle('selected', tariff === 'bundle');
    document.getElementById('tariff-sub').classList.toggle('selected', tariff === 'sub');
    togglePayButton();
}

function togglePayButton() {
    const agreed = document.getElementById('pay-agree-checkbox').checked;
    const btn = document.getElementById('confirm-pay-btn');
    const prices = { single: '49 ₽', bundle: '99 ₽', sub: '149 ₽' };
    const amount = prices[selectedTariff] || '49 ₽';
    btn.disabled = !agreed;
    btn.textContent = `Оплатить ${amount} (Демо-тест) →`;
}

function processDemoPayment() {
    if (selectedTariff === 'sub') {
        const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
        localStorage.setItem(SUB_STORAGE_KEY, String(Date.now() + thirtyDaysMs));
        updateSubscriptionBadge();
    } else if (selectedTariff === 'bundle' && currentTemplate) {
        const bundle = getBundleForTemplate(currentTemplate.id);
        if (bundle) {
            bundle.items.forEach(itemId => paidTemplatesSession.add(itemId));
            markTemplatesAsPaid(bundle.items);
            openEditor(currentTemplate.id, false);
        } else {
            paidTemplatesSession.add(currentTemplate.id);
            markTemplatesAsPaid([currentTemplate.id]);
        }
    } else if (currentTemplate) {
        paidTemplatesSession.add(currentTemplate.id);
        markTemplatesAsPaid([currentTemplate.id]);
    }
    closeModal('paywall-modal');
    executeExport();
}

function executeExport() {
    if (pendingExportType === 'print') {
        printDocument();
    } else {
        downloadDoc();
    }
}

function printDocument() {
    if (!currentTemplate) return;
    const content = document.getElementById('document-preview').innerHTML;
    const printWin = window.open('', '_blank', 'width=850,height=900');
    if (!printWin) {
        window.print();
        return;
    }
    const o = '\x3C';
    printWin.document.open();
    printWin.document.write(
        o + '!DOCTYPE html>' +
        o + 'html>' +
        o + 'head>' +
        o + 'meta charset="utf-8">' +
        o + 'title>' + currentTemplate.title + o + '/title>' +
        o + 'style>' +
        '@page { size: A4; margin: 20mm 15mm 20mm 30mm; }' +
        'body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; color: #000; margin: 0; padding: 0; }' +
        'div[style*="margin-left"] { margin-left: 48% !important; width: 52% !important; text-align: left !important; margin-bottom: 18pt; }' +
        'div[style*="margin-left"] p { text-align: left !important; margin-bottom: 6pt !important; }' +
        'h2 { text-align: center; font-size: 14pt; font-weight: bold; margin: 16pt 0; text-transform: uppercase; }' +
        '.meta-row { display: flex; justify-content: space-between; margin-bottom: 14pt; }' +
        'p { margin: 0 0 10pt 0; text-align: justify; }' +
        '.placeholder-val, .filled-val { font-weight: bold; }' +
        o + '/style>' +
        o + '/head>' +
        o + 'body>' + content + o + '/body>' +
        o + '/html>'
    );
    printWin.document.close();
    printWin.focus();
    setTimeout(() => {
        printWin.print();
        printWin.close();
    }, 250);
}

function downloadDoc() {
    if (!currentTemplate) return;
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = document.getElementById('document-preview').innerHTML;

    tempDiv.querySelectorAll('div[style*="margin-left"]').forEach(headerDiv => {
        headerDiv.querySelectorAll('p').forEach(p => {
            p.style.textAlign = 'left';
            p.style.marginBottom = '6pt';
        });
        const table = document.createElement('table');
        table.setAttribute('style', 'width: 100%; border-collapse: collapse; margin-bottom: 18pt;');
        table.innerHTML = `<tr>
            <td style="width: 48%; border: none; padding: 0;"></td>
            <td style="width: 52%; text-align: left; border: none; padding: 0; vertical-align: top;">
                <div style="font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.4; text-align: left;">${headerDiv.innerHTML}</div>
            </td>
        </tr>`;
        headerDiv.replaceWith(table);
    });

    tempDiv.querySelectorAll('.meta-row').forEach(row => {
        const spans = row.querySelectorAll(':scope > span');
        if (spans.length >= 2) {
            const table = document.createElement('table');
            table.setAttribute('style', 'width: 100%; border-collapse: collapse; margin-bottom: 14pt;');
            table.innerHTML = `<tr>
                <td style="text-align: left; border: none; padding: 0; vertical-align: top;">
                    <span style="font-family: 'Times New Roman', serif; font-size: 12pt;">${spans[0].innerHTML}</span>
                </td>
                <td style="text-align: right; border: none; padding: 0; vertical-align: top;">
                    <span style="font-family: 'Times New Roman', serif; font-size: 12pt;">${spans[1].innerHTML}</span>
                </td>
            </tr>`;
            row.replaceWith(table);
        }
    });

    const o = '\x3C';
    const docHead = o + "html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://w3.org'>" +
        o + "head>" +
        o + "meta charset='utf-8'>" +
        o + "title>" + currentTemplate.title + o + "/title>" +
        o + "style>" +
        "@page WordSection1 { size: 595.3pt 841.9pt; margin: 56.7pt 42.5pt 56.7pt 85.0pt; }" +
        "div.WordSection1 { page: WordSection1; }" +
        "body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; color: #000000; }" +
        "h2 { text-align: center; font-size: 14pt; font-weight: bold; text-transform: uppercase; margin-top: 12pt; margin-bottom: 16pt; }" +
        "p { margin-top: 0; margin-bottom: 10pt; text-align: justify; font-size: 12pt; }" +
        o + "/style>" +
        o + "/head>" +
        o + "body>" + o + "div class='WordSection1'>";
    const docFoot = o + "/div>" + o + "/body>" + o + "/html>";
    const sourceHTML = docHead + tempDiv.innerHTML + docFoot;

    const blob = new Blob(['\ufeff', sourceHTML], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentTemplate.title}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function openLegalModal(type) {
    const titleEl = document.getElementById('legal-modal-title');
    const bodyEl = document.getElementById('legal-modal-body');
    const o = '\x3C';

    if (type === 'offer') {
        titleEl.textContent = 'Публичная оферта на оказание информационно-технических услуг';
        bodyEl.innerHTML = [
            o + 'p>Настоящий документ является официальным предложением (публичной офертой) сервиса ' + o + 'strong>SdelaiDoc (sdelaidoc.ru)' + o + '/strong> для физических и юридических лиц.' + o + '/p>',
            o + 'h4>1. Предмет оферты' + o + '/h4>',
            o + 'p>Исполнитель предоставляет Пользователю доступ к программному онлайн-конструктору для самостоятельного формирования текстов документов на основе типовых шаблонов и их выгрузки в форматах .DOC и PDF.' + o + '/p>',
            o + 'h4>2. Стоимость и порядок оплаты' + o + '/h4>',
            o + 'p>Разовая выгрузка одного сформированного документа составляет ' + o + 'strong>49 рублей' + o + '/strong>. Доступ к комплексному «Пакету сделки» (3 взаимосвязанных документа по одной ситуации на 24 часа) составляет ' + o + 'strong>99 рублей' + o + '/strong>. Полный доступ ко всем шаблонам сервиса на 30 календарных дней («Безлимит») составляет ' + o + 'strong>149 рублей' + o + '/strong>. Автопродление не применяется.' + o + '/p>',
            o + 'h4>3. Ограничение ответственности' + o + '/h4>',
            o + 'p>Шаблоны носят справочно-информационный характер. Пользователь самостоятельно проверяет соответствие сформированного документа условиям конкретной сделки.' + o + '/p>',
            o + 'h4>4. Контакты службы поддержки' + o + '/h4>',
            o + 'p>По вопросам работы сервиса, получения чеков и возврата средств обращайтесь по электронной почте: ' + o + 'strong>support@sdelaidoc.ru' + o + '/strong>, в мессенджер Telegram или в мессенджер MAX (ссылки указаны в подвале сайта).' + o + '/p>'
        ].join('');
    } else {
        titleEl.textContent = 'Политика обработки персональных данных (152-ФЗ)';
        bodyEl.innerHTML = [
            o + 'p>Настоящая Политика составлена в соответствии с требованиями Федерального закона от 27.07.2006 № 152-ФЗ «О персональных данных».' + o + '/p>',
            o + 'h4>1. Локальная обработка реквизитов' + o + '/h4>',
            o + 'p>Все персональные данные, вводимые Пользователем в поля конструктора документов или в раздел «Мои реквизиты» (ФИО, паспортные данные, адреса, номера телефонов), ' + o + 'strong>не передаются и не хранятся на сервере' + o + '/strong>, а обрабатываются исключительно локально в браузере Пользователя (localStorage).' + o + '/p>',
            o + 'h4>2. Данные при оплате' + o + '/h4>',
            o + 'p>При оплате услуг через платёжного партнёра (ЮKassa / Робокасса) адрес электронной почты или телефон используются исключительно для направления кассового чека в соответствии с 54-ФЗ.' + o + '/p>'
        ].join('');
    }

    document.getElementById('legal-modal').style.display = 'flex';
}

function toggleMobileMenu() {
    const sidebar = document.getElementById('main-nav-sidebar');
    const backdrop = document.getElementById('mobile-backdrop');
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle('open');
    backdrop.classList.toggle('open');
}

function switchMobileEditorTab(tab) {
    const formCol = document.getElementById('editor-form-col');
    const canvasCol = document.getElementById('editor-canvas-col');
    const tabForm = document.getElementById('tab-form-btn');
    const tabPrev = document.getElementById('tab-preview-btn');
    if (!formCol || !canvasCol) return;

    if (tab === 'form') {
        formCol.classList.remove('mobile-hidden');
        canvasCol.classList.add('mobile-hidden');
        if (tabForm) tabForm.classList.add('active');
        if (tabPrev) tabPrev.classList.remove('active');
    } else {
        formCol.classList.add('mobile-hidden');
        canvasCol.classList.remove('mobile-hidden');
        if (tabForm) tabForm.classList.remove('active');
        if (tabPrev) tabPrev.classList.add('active');
    }
}

function handleRoute() {
    const hash = window.location.hash.replace('#', '');
    if (hash) {
        openEditor(hash, false);
    } else {
        showCatalog(false);
    }
}
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        ['profile-modal', 'paywall-modal', 'legal-modal'].forEach(id => {
            const el = document.getElementById(id);
            if (el && el.style.display === 'flex') {
                closeModal(id);
            }
        });
        const sidebar = document.getElementById('main-nav-sidebar');
        const backdrop = document.getElementById('mobile-backdrop');
        if (sidebar) sidebar.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
    }
});

window.addEventListener('popstate', handleRoute);

updateProfileWidget();
updateSubscriptionBadge();
initCategories();
renderCatalog();
handleRoute();
(function () {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    const host = ['https://fonts', 'googleapis', 'com'].join('.');
    const query = 'css2?family=Manrope:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@700;800&display=swap';
    l.href = host + '/' + query;
    document.head.appendChild(l);
})();

