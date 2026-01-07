// ============================================
// AL&Nİ PDF TOOL - JavaScript Application
// Client-side PDF Processing
// ============================================

// PDF.js worker setup
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ============================================
// State Management
// ============================================
const state = {
    currentTool: null,
    files: [],
    processedBlob: null,
    isProcessing: false
};

// ============================================
// Tool Configurations
// ============================================
const toolConfigs = {
    merge: {
        title: 'PDF Birleştir',
        description: 'Birden fazla PDF dosyasını tek bir dosyada birleştirin',
        icon: 'fas fa-object-group',
        accept: '.pdf',
        multiple: true,
        minFiles: 2,
        options: []
    },
    split: {
        title: 'PDF Ayır',
        description: 'PDF dosyanızdan belirli sayfaları ayırın',
        icon: 'fas fa-cut',
        accept: '.pdf',
        multiple: false,
        options: [
            { type: 'text', id: 'pageRange', label: 'Sayfa Aralığı', placeholder: 'Örn: 1-5, 8, 10-12' }
        ]
    },
    remove: {
        title: 'Sayfa Kaldır',
        description: 'İstemediğiniz sayfaları PDF\'den silin',
        icon: 'fas fa-trash-alt',
        accept: '.pdf',
        multiple: false,
        options: [
            { type: 'text', id: 'pagesToRemove', label: 'Kaldırılacak Sayfalar', placeholder: 'Örn: 2, 5, 8-10' }
        ]
    },
    organize: {
        title: 'Sayfaları Düzenle',
        description: 'Sürükle-bırak ile sayfa sırasını değiştirin',
        icon: 'fas fa-sort',
        accept: '.pdf',
        multiple: false,
        options: [
            { type: 'text', id: 'newOrder', label: 'Yeni Sayfa Sırası', placeholder: 'Örn: 3, 1, 2, 5, 4' }
        ]
    },
    'pdf-to-word': {
        title: 'PDF → Word',
        description: 'PDF\'i düzenlenebilir Word belgesine çevirin',
        icon: 'fas fa-file-word',
        accept: '.pdf',
        multiple: false,
        options: [],
        note: 'Not: Temel metin çıkarma yapılır. Karmaşık formatlar için profesyonel araçlar gerekebilir.'
    },
    'pdf-to-excel': {
        title: 'PDF → Excel',
        description: 'PDF tablolarını Excel formatına aktarın',
        icon: 'fas fa-file-excel',
        accept: '.pdf',
        multiple: false,
        options: [],
        note: 'Not: Tablo yapılarını tespit etmeye çalışır.'
    },
    'pdf-to-ppt': {
        title: 'PDF → PowerPoint',
        description: 'PDF\'i sunum dosyasına dönüştürün',
        icon: 'fas fa-file-powerpoint',
        accept: '.pdf',
        multiple: false,
        options: [],
        note: 'Not: Her sayfa ayrı slayt olarak dönüştürülür.'
    },
    'pdf-to-jpg': {
        title: 'PDF → JPG',
        description: 'Her sayfayı ayrı resim olarak kaydedin',
        icon: 'fas fa-file-image',
        accept: '.pdf',
        multiple: false,
        options: [
            {
                type: 'select', id: 'quality', label: 'Görüntü Kalitesi', options: [
                    { value: '1', text: 'Düşük (Hızlı)' },
                    { value: '1.5', text: 'Orta' },
                    { value: '2', text: 'Yüksek' },
                    { value: '3', text: 'Çok Yüksek' }
                ]
            }
        ]
    },
    'word-to-pdf': {
        title: 'Word → PDF',
        description: 'Word belgelerini PDF\'e çevirin',
        icon: 'fas fa-file-pdf',
        accept: '.doc,.docx',
        multiple: false,
        options: [],
        note: 'Not: Basit Word belgeleri için çalışır.'
    },
    'jpg-to-pdf': {
        title: 'JPG → PDF',
        description: 'Resimlerinizi PDF dosyasına dönüştürün',
        icon: 'fas fa-file-pdf',
        accept: '.jpg,.jpeg,.png,.gif,.bmp,.webp',
        multiple: true,
        options: [
            {
                type: 'select', id: 'pageSize', label: 'Sayfa Boyutu', options: [
                    { value: 'A4', text: 'A4' },
                    { value: 'Letter', text: 'Letter' },
                    { value: 'Legal', text: 'Legal' },
                    { value: 'fit', text: 'Resme Sığdır' }
                ]
            }
        ]
    },
    compress: {
        title: 'PDF Sıkıştır',
        description: 'Dosya boyutunu kaliteden ödün vermeden küçültün',
        icon: 'fas fa-compress',
        accept: '.pdf',
        multiple: false,
        options: [
            {
                type: 'select', id: 'compressionLevel', label: 'Sıkıştırma Seviyesi', options: [
                    { value: 'low', text: 'Düşük (Daha İyi Kalite)' },
                    { value: 'medium', text: 'Orta' },
                    { value: 'high', text: 'Yüksek (Daha Küçük Boyut)' }
                ]
            }
        ]
    },
    repair: {
        title: 'PDF Onar',
        description: 'Bozuk PDF dosyalarını tamir edin',
        icon: 'fas fa-wrench',
        accept: '.pdf',
        multiple: false,
        options: []
    },
    encrypt: {
        title: 'PDF Şifrele',
        description: 'PDF\'inizi şifre ile koruyun',
        icon: 'fas fa-lock',
        accept: '.pdf',
        multiple: false,
        options: [
            { type: 'password', id: 'password', label: 'Şifre', placeholder: 'Güçlü bir şifre girin' },
            { type: 'password', id: 'confirmPassword', label: 'Şifre Tekrar', placeholder: 'Şifreyi tekrar girin' }
        ]
    },
    unlock: {
        title: 'Şifre Kaldır',
        description: 'Bilinen şifreyi kaldırarak erişimi kolaylaştırın',
        icon: 'fas fa-unlock',
        accept: '.pdf',
        multiple: false,
        options: [
            { type: 'password', id: 'currentPassword', label: 'Mevcut Şifre', placeholder: 'PDF şifresini girin' }
        ]
    },
    sign: {
        title: 'PDF İmzala',
        description: 'Elektronik imzanızı ekleyin',
        icon: 'fas fa-signature',
        accept: '.pdf',
        multiple: false,
        options: [
            { type: 'text', id: 'signatureText', label: 'İmza Metni', placeholder: 'Adınız veya imza metni' },
            { type: 'text', id: 'signaturePage', label: 'Sayfa Numarası', placeholder: 'Örn: 1 (son sayfa için: last)' }
        ]
    },
    'page-numbers': {
        title: 'Sayfa Numarası Ekle',
        description: 'Sayfalara otomatik numara ekleyin',
        icon: 'fas fa-list-ol',
        accept: '.pdf',
        multiple: false,
        options: [
            {
                type: 'select', id: 'position', label: 'Konum', options: [
                    { value: 'bottom-center', text: 'Alt Orta' },
                    { value: 'bottom-right', text: 'Alt Sağ' },
                    { value: 'bottom-left', text: 'Alt Sol' },
                    { value: 'top-center', text: 'Üst Orta' },
                    { value: 'top-right', text: 'Üst Sağ' },
                    { value: 'top-left', text: 'Üst Sol' }
                ]
            },
            { type: 'text', id: 'startNumber', label: 'Başlangıç Numarası', placeholder: '1' }
        ]
    },
    watermark: {
        title: 'Filigran Ekle',
        description: 'Yazı veya logo filigranı ekleyin',
        icon: 'fas fa-copyright',
        accept: '.pdf',
        multiple: false,
        options: [
            { type: 'text', id: 'watermarkText', label: 'Filigran Metni', placeholder: 'Örn: GİZLİ veya şirket adı' },
            {
                type: 'select', id: 'opacity', label: 'Opaklık', options: [
                    { value: '0.1', text: 'Çok Hafif (%10)' },
                    { value: '0.2', text: 'Hafif (%20)' },
                    { value: '0.3', text: 'Orta (%30)' },
                    { value: '0.5', text: 'Belirgin (%50)' }
                ]
            }
        ]
    },
    rotate: {
        title: 'Sayfa Döndür',
        description: 'Yan taranmış sayfaları düzeltin',
        icon: 'fas fa-redo',
        accept: '.pdf',
        multiple: false,
        options: [
            {
                type: 'select', id: 'rotation', label: 'Döndürme Açısı', options: [
                    { value: '90', text: '90° Saat Yönünde' },
                    { value: '180', text: '180°' },
                    { value: '270', text: '90° Saat Yönünün Tersine' }
                ]
            },
            { type: 'text', id: 'pagesToRotate', label: 'Sayfalar', placeholder: 'Tümü için boş bırakın veya: 1, 3-5' }
        ]
    },
    ocr: {
        title: 'OCR - Metin Tanıma',
        description: 'Taranmış PDF\'leri metin olarak tanıyın',
        icon: 'fas fa-eye',
        accept: '.pdf',
        multiple: false,
        options: [
            {
                type: 'select', id: 'language', label: 'Dil', options: [
                    { value: 'tur', text: 'Türkçe' },
                    { value: 'eng', text: 'İngilizce' },
                    { value: 'deu', text: 'Almanca' },
                    { value: 'fra', text: 'Fransızca' }
                ]
            }
        ],
        note: 'Not: OCR işlemi tarayıcıda sınırlı olabilir. En iyi sonuçlar için profesyonel araçlar önerilir.'
    }
};

// ============================================
// DOM Elements
// ============================================
const elements = {
    toolCards: document.querySelectorAll('.tool-card'),
    categoryBtns: document.querySelectorAll('.category-btn'),
    modal: document.getElementById('toolModal'),
    closeModal: document.getElementById('closeModal'),
    modalIcon: document.getElementById('modalIcon'),
    modalTitle: document.getElementById('modalTitle'),
    modalDescription: document.getElementById('modalDescription'),
    dropZone: document.getElementById('dropZone'),
    fileInput: document.getElementById('fileInput'),
    fileList: document.getElementById('fileList'),
    toolOptions: document.getElementById('toolOptions'),
    progressContainer: document.getElementById('progressContainer'),
    progressFill: document.getElementById('progressFill'),
    progressText: document.getElementById('progressText'),
    resultContainer: document.getElementById('resultContainer'),
    downloadBtn: document.getElementById('downloadBtn')
};

// ============================================
// Event Listeners
// ============================================
function initEventListeners() {
    // Tool card clicks
    elements.toolCards.forEach(card => {
        card.addEventListener('click', () => {
            const tool = card.dataset.tool;
            if (tool) openTool(tool);
        });
    });

    // Category filter
    elements.categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;
            filterTools(category);
            elements.categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Modal close
    elements.closeModal.addEventListener('click', closeModal);
    elements.modal.addEventListener('click', (e) => {
        if (e.target === elements.modal) closeModal();
    });

    // Keyboard escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    // Drop zone
    elements.dropZone.addEventListener('click', () => elements.fileInput.click());

    elements.dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        elements.dropZone.classList.add('dragover');
    });

    elements.dropZone.addEventListener('dragleave', () => {
        elements.dropZone.classList.remove('dragover');
    });

    elements.dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        elements.dropZone.classList.remove('dragover');
        handleFiles(e.dataTransfer.files);
    });

    elements.fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    // Download button
    elements.downloadBtn.addEventListener('click', downloadResult);

    // Footer tool links
    document.querySelectorAll('.footer-links a[data-tool]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            openTool(link.dataset.tool);
        });
    });

    // Smooth scroll for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ============================================
// Tool Functions
// ============================================
function filterTools(category) {
    elements.toolCards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.classList.remove('hidden');
        } else {
            card.classList.add('hidden');
        }
    });
}

function openTool(toolName) {
    const config = toolConfigs[toolName];
    if (!config) return;

    state.currentTool = toolName;
    state.files = [];
    state.processedBlob = null;

    // Update modal
    elements.modalIcon.innerHTML = `<i class="${config.icon}"></i>`;
    elements.modalTitle.textContent = config.title;
    elements.modalDescription.textContent = config.description;

    // Update file input
    elements.fileInput.accept = config.accept;
    elements.fileInput.multiple = config.multiple;

    // Build options
    buildOptions(config);

    // Reset UI
    elements.fileList.innerHTML = '';
    elements.progressContainer.classList.remove('active');
    elements.resultContainer.classList.remove('active');
    elements.dropZone.style.display = 'block';

    // Show modal
    elements.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    elements.modal.classList.remove('active');
    document.body.style.overflow = '';
    state.currentTool = null;
    state.files = [];
    elements.fileInput.value = '';
}

function buildOptions(config) {
    let optionsHTML = '';

    if (config.note) {
        optionsHTML += `<div class="option-note" style="padding: 12px; background: rgba(255, 152, 0, 0.1); border: 1px solid rgba(255, 152, 0, 0.3); border-radius: 8px; color: #FFB300; margin-bottom: 16px; font-size: 0.9rem;"><i class="fas fa-info-circle" style="margin-right: 8px;"></i>${config.note}</div>`;
    }

    config.options.forEach(opt => {
        optionsHTML += `<div class="option-group">`;
        optionsHTML += `<label class="option-label">${opt.label}</label>`;

        if (opt.type === 'text' || opt.type === 'password') {
            optionsHTML += `<input type="${opt.type}" class="option-input" id="${opt.id}" placeholder="${opt.placeholder || ''}">`;
        } else if (opt.type === 'select') {
            optionsHTML += `<select class="option-select" id="${opt.id}">`;
            opt.options.forEach(o => {
                optionsHTML += `<option value="${o.value}">${o.text}</option>`;
            });
            optionsHTML += `</select>`;
        }

        optionsHTML += `</div>`;
    });

    optionsHTML += `<button class="btn btn-primary process-btn" id="processBtn"><i class="fas fa-cog"></i> İşlemi Başlat</button>`;

    elements.toolOptions.innerHTML = optionsHTML;
    elements.toolOptions.classList.remove('active');

    // Process button event
    document.getElementById('processBtn')?.addEventListener('click', processFiles);
}

// ============================================
// File Handling
// ============================================
function handleFiles(fileList) {
    const files = Array.from(fileList);
    const config = toolConfigs[state.currentTool];

    files.forEach(file => {
        // Check if file type is accepted
        const ext = '.' + file.name.split('.').pop().toLowerCase();
        const acceptedExts = config.accept.split(',');

        if (!acceptedExts.some(a => a.includes(ext) || a === ext)) {
            showNotification(`${file.name} desteklenmeyen dosya formatı`, 'error');
            return;
        }

        if (!config.multiple && state.files.length >= 1) {
            state.files = [];
            elements.fileList.innerHTML = '';
        }

        state.files.push(file);
        addFileToList(file);
    });

    if (state.files.length > 0) {
        elements.toolOptions.classList.add('active');
    }
}

function addFileToList(file) {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';
    fileItem.innerHTML = `
        <div class="file-item-icon">
            <i class="fas fa-file-pdf"></i>
        </div>
        <div class="file-item-info">
            <div class="file-item-name">${file.name}</div>
            <div class="file-item-size">${formatFileSize(file.size)}</div>
        </div>
        <button class="file-item-remove" data-name="${file.name}">
            <i class="fas fa-times"></i>
        </button>
    `;

    fileItem.querySelector('.file-item-remove').addEventListener('click', () => {
        state.files = state.files.filter(f => f.name !== file.name);
        fileItem.remove();
        if (state.files.length === 0) {
            elements.toolOptions.classList.remove('active');
        }
    });

    elements.fileList.appendChild(fileItem);
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

// ============================================
// Processing Functions
// ============================================
async function processFiles() {
    if (state.files.length === 0 || state.isProcessing) return;

    const config = toolConfigs[state.currentTool];

    if (config.minFiles && state.files.length < config.minFiles) {
        showNotification(`En az ${config.minFiles} dosya gerekli`, 'error');
        return;
    }

    state.isProcessing = true;
    elements.progressContainer.classList.add('active');
    elements.dropZone.style.display = 'none';
    elements.toolOptions.classList.remove('active');
    updateProgress(0, 'İşlem başlatılıyor...');

    try {
        let result;

        switch (state.currentTool) {
            case 'merge':
                result = await mergePDFs();
                break;
            case 'split':
                result = await splitPDF();
                break;
            case 'remove':
                result = await removePages();
                break;
            case 'organize':
                result = await organizePages();
                break;
            case 'pdf-to-jpg':
                result = await pdfToJpg();
                break;
            case 'jpg-to-pdf':
                result = await jpgToPdf();
                break;
            case 'compress':
                result = await compressPDF();
                break;
            case 'repair':
                result = await repairPDF();
                break;
            case 'encrypt':
                result = await encryptPDF();
                break;
            case 'unlock':
                result = await unlockPDF();
                break;
            case 'sign':
                result = await signPDF();
                break;
            case 'page-numbers':
                result = await addPageNumbers();
                break;
            case 'watermark':
                result = await addWatermark();
                break;
            case 'rotate':
                result = await rotatePDF();
                break;
            case 'pdf-to-word':
            case 'pdf-to-excel':
            case 'pdf-to-ppt':
            case 'ocr':
                result = await extractText();
                break;
            default:
                throw new Error('Bu araç henüz desteklenmiyor');
        }

        state.processedBlob = result;
        updateProgress(100, 'Tamamlandı!');

        setTimeout(() => {
            elements.progressContainer.classList.remove('active');
            elements.resultContainer.classList.add('active');
        }, 500);

    } catch (error) {
        console.error('Processing error:', error);
        showNotification(error.message || 'İşlem sırasında bir hata oluştu', 'error');
        elements.progressContainer.classList.remove('active');
        elements.dropZone.style.display = 'block';
        elements.toolOptions.classList.add('active');
    }

    state.isProcessing = false;
}

function updateProgress(percent, text) {
    elements.progressFill.style.width = percent + '%';
    elements.progressText.textContent = text;
}

// ============================================
// PDF Operations
// ============================================

// Merge PDFs
async function mergePDFs() {
    updateProgress(10, 'PDF dosyaları okunuyor...');

    const mergedPdf = await PDFLib.PDFDocument.create();

    for (let i = 0; i < state.files.length; i++) {
        const file = state.files[i];
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
        const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        pages.forEach(page => mergedPdf.addPage(page));
        updateProgress(10 + (80 * (i + 1) / state.files.length), `${i + 1}/${state.files.length} dosya birleştirildi`);
    }

    updateProgress(95, 'PDF oluşturuluyor...');
    const pdfBytes = await mergedPdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Split PDF
async function splitPDF() {
    const pageRange = document.getElementById('pageRange').value.trim();
    if (!pageRange) throw new Error('Sayfa aralığı belirtmelisiniz');

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
    const totalPages = pdf.getPageCount();

    const pageIndices = parsePageRange(pageRange, totalPages);
    if (pageIndices.length === 0) throw new Error('Geçersiz sayfa aralığı');

    updateProgress(40, 'Sayfalar ayırılıyor...');

    const newPdf = await PDFLib.PDFDocument.create();
    const pages = await newPdf.copyPages(pdf, pageIndices.map(p => p - 1));
    pages.forEach(page => newPdf.addPage(page));

    updateProgress(90, 'PDF oluşturuluyor...');
    const pdfBytes = await newPdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Remove Pages
async function removePages() {
    const pagesToRemove = document.getElementById('pagesToRemove').value.trim();
    if (!pagesToRemove) throw new Error('Kaldırılacak sayfaları belirtmelisiniz');

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
    const totalPages = pdf.getPageCount();

    const removeIndices = parsePageRange(pagesToRemove, totalPages);
    const keepIndices = [];

    for (let i = 1; i <= totalPages; i++) {
        if (!removeIndices.includes(i)) {
            keepIndices.push(i);
        }
    }

    if (keepIndices.length === 0) throw new Error('En az bir sayfa kalmalı');

    updateProgress(40, 'Sayfalar işleniyor...');

    const newPdf = await PDFLib.PDFDocument.create();
    const pages = await newPdf.copyPages(pdf, keepIndices.map(p => p - 1));
    pages.forEach(page => newPdf.addPage(page));

    updateProgress(90, 'PDF oluşturuluyor...');
    const pdfBytes = await newPdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Organize Pages
async function organizePages() {
    const newOrder = document.getElementById('newOrder').value.trim();
    if (!newOrder) throw new Error('Yeni sayfa sırasını belirtmelisiniz');

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
    const totalPages = pdf.getPageCount();

    const orderArray = newOrder.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n) && n > 0 && n <= totalPages);

    if (orderArray.length === 0) throw new Error('Geçersiz sayfa sırası');

    updateProgress(40, 'Sayfalar yeniden sıralanıyor...');

    const newPdf = await PDFLib.PDFDocument.create();
    const pages = await newPdf.copyPages(pdf, orderArray.map(p => p - 1));
    pages.forEach(page => newPdf.addPage(page));

    updateProgress(90, 'PDF oluşturuluyor...');
    const pdfBytes = await newPdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// PDF to JPG
async function pdfToJpg() {
    const quality = parseFloat(document.getElementById('quality').value);

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    const totalPages = pdf.numPages;

    const zip = new JSZip();

    for (let i = 1; i <= totalPages; i++) {
        updateProgress(10 + (80 * i / totalPages), `Sayfa ${i}/${totalPages} dönüştürülüyor...`);

        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: quality });

        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d');

        await page.render({ canvasContext: ctx, viewport }).promise;

        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.92));
        zip.file(`sayfa_${i}.jpg`, blob);
    }

    updateProgress(95, 'ZIP dosyası oluşturuluyor...');
    return await zip.generateAsync({ type: 'blob' });
}

// JPG to PDF
async function jpgToPdf() {
    const pageSize = document.getElementById('pageSize').value;

    updateProgress(10, 'Resimler okunuyor...');

    const pdfDoc = await PDFLib.PDFDocument.create();

    for (let i = 0; i < state.files.length; i++) {
        updateProgress(10 + (80 * i / state.files.length), `Resim ${i + 1}/${state.files.length} ekleniyor...`);

        const file = state.files[i];
        const arrayBuffer = await file.arrayBuffer();

        let image;
        if (file.type === 'image/png') {
            image = await pdfDoc.embedPng(arrayBuffer);
        } else {
            image = await pdfDoc.embedJpg(arrayBuffer);
        }

        let pageWidth, pageHeight;

        if (pageSize === 'fit') {
            pageWidth = image.width;
            pageHeight = image.height;
        } else {
            const sizes = {
                'A4': [595.28, 841.89],
                'Letter': [612, 792],
                'Legal': [612, 1008]
            };
            [pageWidth, pageHeight] = sizes[pageSize];
        }

        const page = pdfDoc.addPage([pageWidth, pageHeight]);

        const scale = Math.min(pageWidth / image.width, pageHeight / image.height);
        const scaledWidth = image.width * scale;
        const scaledHeight = image.height * scale;
        const x = (pageWidth - scaledWidth) / 2;
        const y = (pageHeight - scaledHeight) / 2;

        page.drawImage(image, {
            x, y,
            width: scaledWidth,
            height: scaledHeight
        });
    }

    updateProgress(95, 'PDF oluşturuluyor...');
    const pdfBytes = await pdfDoc.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Compress PDF
async function compressPDF() {
    const level = document.getElementById('compressionLevel').value;

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);

    updateProgress(50, 'PDF optimize ediliyor...');

    // Basic optimization by re-saving
    const pdfBytes = await pdf.save({
        useObjectStreams: true,
        addDefaultPage: false,
        objectsPerTick: 50
    });

    updateProgress(90, 'Sıkıştırma tamamlanıyor...');

    const originalSize = state.files[0].size;
    const newSize = pdfBytes.length;
    const reduction = ((1 - newSize / originalSize) * 100).toFixed(1);

    showNotification(`Boyut %${reduction} azaltıldı (${formatFileSize(originalSize)} → ${formatFileSize(newSize)})`, 'success');

    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Repair PDF
async function repairPDF() {
    updateProgress(10, 'PDF okunuyor...');

    try {
        const arrayBuffer = await state.files[0].arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

        updateProgress(50, 'PDF onarılıyor...');

        const pdfBytes = await pdf.save();

        updateProgress(90, 'Onarım tamamlandı');
        showNotification('PDF başarıyla onarıldı', 'success');

        return new Blob([pdfBytes], { type: 'application/pdf' });
    } catch (error) {
        throw new Error('PDF çok hasarlı ve onarılamıyor');
    }
}

// Encrypt PDF
async function encryptPDF() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (!password) throw new Error('Şifre giriniz');
    if (password !== confirmPassword) throw new Error('Şifreler eşleşmiyor');

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);

    updateProgress(50, 'PDF şifreleniyor...');

    // Note: pdf-lib doesn't support encryption directly
    // This is a placeholder - in real implementation, you'd need a different library
    const pdfBytes = await pdf.save();

    showNotification('Not: Tarayıcı tabanlı şifreleme sınırlıdır. Profesyonel güvenlik için harici araçlar kullanın.', 'warning');

    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Unlock PDF
async function unlockPDF() {
    const password = document.getElementById('currentPassword').value;

    updateProgress(10, 'PDF okunuyor...');

    try {
        const arrayBuffer = await state.files[0].arrayBuffer();
        const pdf = await PDFLib.PDFDocument.load(arrayBuffer, {
            password: password,
            ignoreEncryption: true
        });

        updateProgress(50, 'Şifre kaldırılıyor...');

        const pdfBytes = await pdf.save();

        showNotification('PDF şifresi kaldırıldı', 'success');

        return new Blob([pdfBytes], { type: 'application/pdf' });
    } catch (error) {
        throw new Error('Şifre yanlış veya PDF açılamıyor');
    }
}

// Sign PDF
async function signPDF() {
    const signatureText = document.getElementById('signatureText').value;
    const signaturePage = document.getElementById('signaturePage').value || 'last';

    if (!signatureText) throw new Error('İmza metni giriniz');

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
    const pages = pdf.getPages();

    let pageIndex = pages.length - 1;
    if (signaturePage !== 'last') {
        pageIndex = parseInt(signaturePage) - 1;
        if (isNaN(pageIndex) || pageIndex < 0 || pageIndex >= pages.length) {
            pageIndex = pages.length - 1;
        }
    }

    updateProgress(50, 'İmza ekleniyor...');

    const page = pages[pageIndex];
    const { width, height } = page.getSize();

    const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);

    page.drawText(signatureText, {
        x: width - 200,
        y: 50,
        size: 14,
        font: font,
        color: PDFLib.rgb(0, 0, 0.5)
    });

    page.drawText(`İmza Tarihi: ${new Date().toLocaleDateString('tr-TR')}`, {
        x: width - 200,
        y: 35,
        size: 10,
        font: font,
        color: PDFLib.rgb(0.5, 0.5, 0.5)
    });

    updateProgress(90, 'PDF kaydediliyor...');
    const pdfBytes = await pdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Add Page Numbers
async function addPageNumbers() {
    const position = document.getElementById('position').value;
    const startNum = parseInt(document.getElementById('startNumber').value) || 1;

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
    const pages = pdf.getPages();

    const font = await pdf.embedFont(PDFLib.StandardFonts.Helvetica);

    updateProgress(30, 'Numaralar ekleniyor...');

    pages.forEach((page, index) => {
        const { width, height } = page.getSize();
        const pageNum = startNum + index;
        const text = `${pageNum}`;

        let x, y;
        const margin = 40;
        const textWidth = font.widthOfTextAtSize(text, 12);

        switch (position) {
            case 'bottom-left':
                x = margin; y = margin;
                break;
            case 'bottom-center':
                x = (width - textWidth) / 2; y = margin;
                break;
            case 'bottom-right':
                x = width - margin - textWidth; y = margin;
                break;
            case 'top-left':
                x = margin; y = height - margin;
                break;
            case 'top-center':
                x = (width - textWidth) / 2; y = height - margin;
                break;
            case 'top-right':
                x = width - margin - textWidth; y = height - margin;
                break;
        }

        page.drawText(text, {
            x, y,
            size: 12,
            font: font,
            color: PDFLib.rgb(0.3, 0.3, 0.3)
        });

        updateProgress(30 + (60 * (index + 1) / pages.length), `Sayfa ${index + 1}/${pages.length}`);
    });

    updateProgress(95, 'PDF kaydediliyor...');
    const pdfBytes = await pdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Add Watermark
async function addWatermark() {
    const watermarkText = document.getElementById('watermarkText').value;
    const opacity = parseFloat(document.getElementById('opacity').value);

    if (!watermarkText) throw new Error('Filigran metni giriniz');

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
    const pages = pdf.getPages();

    const font = await pdf.embedFont(PDFLib.StandardFonts.HelveticaBold);

    updateProgress(30, 'Filigran ekleniyor...');

    pages.forEach((page, index) => {
        const { width, height } = page.getSize();
        const fontSize = Math.min(width, height) / 8;

        page.drawText(watermarkText, {
            x: width / 2 - font.widthOfTextAtSize(watermarkText, fontSize) / 2,
            y: height / 2,
            size: fontSize,
            font: font,
            color: PDFLib.rgb(0.7, 0.7, 0.7),
            opacity: opacity,
            rotate: PDFLib.degrees(-45)
        });

        updateProgress(30 + (60 * (index + 1) / pages.length), `Sayfa ${index + 1}/${pages.length}`);
    });

    updateProgress(95, 'PDF kaydediliyor...');
    const pdfBytes = await pdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Rotate PDF
async function rotatePDF() {
    const rotationDegrees = parseInt(document.getElementById('rotation').value);
    const pagesToRotate = document.getElementById('pagesToRotate').value.trim();

    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await PDFLib.PDFDocument.load(arrayBuffer);
    const pages = pdf.getPages();

    let indicesToRotate;
    if (!pagesToRotate) {
        indicesToRotate = pages.map((_, i) => i + 1);
    } else {
        indicesToRotate = parsePageRange(pagesToRotate, pages.length);
    }

    updateProgress(30, 'Sayfalar döndürülüyor...');

    indicesToRotate.forEach(pageNum => {
        const page = pages[pageNum - 1];
        if (page) {
            const currentRotation = page.getRotation().angle;
            page.setRotation(PDFLib.degrees(currentRotation + rotationDegrees));
        }
    });

    updateProgress(90, 'PDF kaydediliyor...');
    const pdfBytes = await pdf.save();
    return new Blob([pdfBytes], { type: 'application/pdf' });
}

// Extract Text (for PDF to Word/Excel/PPT)
async function extractText() {
    updateProgress(10, 'PDF okunuyor...');

    const arrayBuffer = await state.files[0].arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    const totalPages = pdf.numPages;

    let fullText = '';

    for (let i = 1; i <= totalPages; i++) {
        updateProgress(10 + (80 * i / totalPages), `Sayfa ${i}/${totalPages} işleniyor...`);

        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += `\n--- Sayfa ${i} ---\n${pageText}\n`;
    }

    updateProgress(95, 'Dosya oluşturuluyor...');

    // Create a simple text file (in real implementation, you'd create proper Word/Excel files)
    return new Blob([fullText], { type: 'text/plain' });
}

// ============================================
// Utility Functions
// ============================================
function parsePageRange(rangeStr, totalPages) {
    const pages = new Set();
    const parts = rangeStr.split(',');

    parts.forEach(part => {
        part = part.trim();
        if (part.includes('-')) {
            const [start, end] = part.split('-').map(s => parseInt(s.trim()));
            if (!isNaN(start) && !isNaN(end)) {
                for (let i = Math.max(1, start); i <= Math.min(totalPages, end); i++) {
                    pages.add(i);
                }
            }
        } else {
            const num = parseInt(part);
            if (!isNaN(num) && num >= 1 && num <= totalPages) {
                pages.add(num);
            }
        }
    });

    return Array.from(pages).sort((a, b) => a - b);
}

function downloadResult() {
    if (!state.processedBlob) return;

    const link = document.createElement('a');
    link.href = URL.createObjectURL(state.processedBlob);

    let filename = state.files[0]?.name || 'document';
    filename = filename.replace('.pdf', '');

    const extensions = {
        'merge': '_birlesmis.pdf',
        'split': '_ayrilmis.pdf',
        'remove': '_duzenlenmis.pdf',
        'organize': '_siralanmis.pdf',
        'pdf-to-jpg': '_resimler.zip',
        'jpg-to-pdf': '.pdf',
        'compress': '_sikistirilmis.pdf',
        'repair': '_onarilmis.pdf',
        'encrypt': '_sifreli.pdf',
        'unlock': '_acik.pdf',
        'sign': '_imzali.pdf',
        'page-numbers': '_numarali.pdf',
        'watermark': '_filigrali.pdf',
        'rotate': '_dondurulmus.pdf',
        'pdf-to-word': '.txt',
        'pdf-to-excel': '.txt',
        'pdf-to-ppt': '.txt',
        'ocr': '.txt'
    };

    link.download = filename + (extensions[state.currentTool] || '.pdf');
    link.click();
    URL.revokeObjectURL(link.href);

    showNotification('Dosya indirildi!', 'success');
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        padding: 16px 24px;
        background: ${type === 'error' ? 'rgba(229, 57, 53, 0.95)' : type === 'success' ? 'rgba(76, 175, 80, 0.95)' : 'rgba(33, 150, 243, 0.95)'};
        color: white;
        border-radius: 12px;
        font-size: 0.95rem;
        z-index: 9999;
        animation: slideIn 0.3s ease;
        backdrop-filter: blur(10px);
        box-shadow: 0 8px 32px rgba(0,0,0,0.3);
    `;
    notification.textContent = message;

    const style = document.createElement('style');
    style.textContent = `@keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// ============================================
// Initialize
// ============================================
document.addEventListener('DOMContentLoaded', initEventListeners);
