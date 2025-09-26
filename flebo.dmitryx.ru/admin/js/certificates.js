import { uploadCertificate, deleteCertificate } from './api.js';

const API_BASE = "https://flebo-site-api.dmitryx.ru/api/v1/certificate/";

// Загрузка и отображение сертификатов
export async function loadCertificates() {
    const tbody = document.querySelector('#certificates-table tbody');
    const countElement = document.getElementById('certificates-count');

    if (!tbody || !countElement) return;

    tbody.innerHTML = '';
    countElement.textContent = '0';

    try {
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error('Ошибка сети при загрузке сертификатов');

        const data = await res.json();

        if (!data.certificates || data.certificates.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Нет сертификатов</td></tr>`;
            countElement.textContent = '0';
            return;
        }

        const baseImageUrl = API_BASE + 'image/';

        data.certificates.forEach(cert => {
            const imgSrc = baseImageUrl + cert.filename;
            const dateStr = new Date(cert.upload_time).toLocaleDateString();

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${cert.id}</td>
                <td><img src="${imgSrc}" alt="${cert.original_filename}" style="max-height:50px; border-radius:5px;"></td>
                <td>${cert.original_filename}</td>
                <td>${dateStr}</td>
                <td>
                    <button class="action-btn delete-btn" data-id="${cert.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);

            row.querySelector('.delete-btn').addEventListener('click', async () => {
                if (!confirm('Вы уверены, что хотите удалить этот сертификат?')) return;

                try {
                    const delRes = await fetch(API_BASE + cert.id, { method: 'DELETE' });
                    if (!delRes.ok) throw new Error('Ошибка при удалении сертификата');

                    alert('Сертификат удалён');
                    await loadCertificates();
                } catch (err) {
                    alert('Не удалось удалить сертификат');
                    console.error(err);
                }
            });
        });

        countElement.textContent = data.certificates.length.toString();

    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:red;">Ошибка загрузки сертификатов</td></tr>`;
        console.error(err);
    }
}

// Настройка загрузки и превью файла
function setupCertificateUpload() {
    const uploadArea = document.getElementById('cert-upload-area');
    const fileInput = document.getElementById('cert-file');
    const preview = document.getElementById('cert-preview');

    if (!uploadArea || !fileInput || !preview) return;

    uploadArea.addEventListener('click', () => fileInput.click());

    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#3498db';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = '#ddd';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#ddd';
        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            showPreview(fileInput, preview);
        }
    });

    fileInput.addEventListener('change', () => {
        showPreview(fileInput, preview);
    });
}

function showPreview(fileInput, previewElement) {
    const file = fileInput.files[0];
    if (!file) return;

    if (!file.type.match('image.*')) {
        alert('Пожалуйста, выберите изображение');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        previewElement.innerHTML = `<img src="${e.target.result}" alt="Предпросмотр" style="max-width:150px; border-radius:8px;">`;
        previewElement.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

async function addCertificate() {
    const fileInput = document.getElementById('cert-file');
    if (!fileInput || !fileInput.files.length) {
        alert('Пожалуйста, выберите файл сертификата');
        return;
    }

    try {
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);

        const res = await fetch(API_BASE + 'upload', {
            method: 'POST',
            body: formData
        });

        if (!res.ok) throw new Error('Ошибка при загрузке сертификата');

        alert('Сертификат успешно добавлен');

        fileInput.value = '';
        const preview = document.getElementById('cert-preview');
        if (preview) {
            preview.innerHTML = '';
            preview.style.display = 'none';
        }

        await loadCertificates();

    } catch (err) {
        alert('Ошибка при добавлении сертификата: ' + err.message);
        console.error(err);
    }
}

// Инициализация
export function setupCertificates() {
    if (!document.getElementById('certificates-section')) return;

    setupCertificateUpload();
    loadCertificates();

    const addBtn = document.getElementById('add-certificate');
    if (addBtn) {
        addBtn.addEventListener('click', (e) => {
            e.preventDefault();
            addCertificate();
        });
    }
}
