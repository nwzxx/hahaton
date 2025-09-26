import { uploadGallery, deleteGallery } from './api.js';

const API_BASE = "https://flebo-site-api.dmitryx.ru/api/v1/gallery/";

// Загрузка и отображение фотографий галереи
export async function loadGallery() {
    const tbody = document.querySelector('#gallery-table tbody');
    const countElement = document.getElementById('photos-count'); // можно создать отдельный счетчик для галереи, если надо

    if (!tbody || !countElement) return;

    tbody.innerHTML = '';
    countElement.textContent = '0';

    try {
        const res = await fetch(API_BASE);
        if (!res.ok) throw new Error('Ошибка сети при загрузке фото');

        const data = await res.json();

        if (!data.gallery || data.gallery.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Нет фото</td></tr>`;
            countElement.textContent = '0';
            return;
        }

        // Предположим, что в ответе есть поле gallery — массив объектов
        data.gallery.forEach(photo => {
            // Учитываем, что в API могут быть поля filename, original_filename, upload_time
            const imgSrc = API_BASE + 'image/' + photo.filename;
            const dateStr = new Date(photo.upload_time).toLocaleDateString();

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${photo.id}</td>
                <td><img src="${imgSrc}" alt="${photo.original_filename}" style="max-height:50px; border-radius:5px;"></td>
                <td>${photo.original_filename}</td>
                <td>${dateStr}</td>
                <td>
                    <button class="action-btn delete-btn" data-id="${photo.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);

            row.querySelector('.delete-btn').addEventListener('click', async () => {
                if (!confirm('Вы уверены, что хотите удалить это фото?')) return;

                try {
                    const delRes = await fetch(API_BASE + photo.id, { method: 'DELETE' });
                    if (!delRes.ok) throw new Error('Ошибка при удалении фото');

                    alert('Фото удалено');
                    await loadGallery();
                } catch (err) {
                    alert('Не удалось удалить фото');
                    console.error(err);
                }
            });
        });

        countElement.textContent = data.gallery.length.toString();

    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:red;">Ошибка загрузки фото</td></tr>`;
        console.error(err);
    }
}

// Настройка загрузки и превью файла (аналогично certificates.js)
function setupGalleryUpload() {
    const uploadArea = document.getElementById('gallery-upload-area');
    const fileInput = document.getElementById('gallery-file');
    const preview = document.getElementById('gallery-preview');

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

async function addGallery() {
    const fileInput = document.getElementById('gallery-file');
    if (!fileInput || !fileInput.files.length) {
        alert('Пожалуйста, выберите файл фото');
        return;
    }

    try {
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);

        const res = await fetch(API_BASE + 'upload', {
            method: 'POST',
            body: formData
        });

        if (!res.ok) throw new Error('Ошибка при загрузке фото');

        alert('Фото успешно добавлено');

        fileInput.value = '';
        const preview = document.getElementById('gallery-preview');
        if (preview) {
            preview.innerHTML = '';
            preview.style.display = 'none';
        }

        await loadGallery();

    } catch (err) {
        alert('Ошибка при добавлении фото: ' + err.message);
        console.error(err);
    }
}

// Инициализация
export function setupGallery() {
    if (!document.getElementById('gallery-section')) return;

    setupGalleryUpload();
    loadGallery();

    const addBtn = document.getElementById('add-gallery');
    if (addBtn) {
        addBtn.addEventListener('click', (e) => {
            e.preventDefault();
            addGallery();
        });
    }
}
