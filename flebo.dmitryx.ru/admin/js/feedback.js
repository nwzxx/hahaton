import { getFeedbacks, updateFeedback, deleteFeedback } from './api.js';

// Загрузка и отображение отзывов
export async function loadFeedbacks() {
    const moderationTbody = document.querySelector('#moderation-feedback-table tbody');
    const publishedTbody = document.querySelector('#published-feedback-table tbody');
    const countElement = document.getElementById('feedback-count');

    if (!moderationTbody || !publishedTbody || !countElement) return;

    // Очищаем таблицы
    moderationTbody.innerHTML = '';
    publishedTbody.innerHTML = '';
    countElement.textContent = '0';

    try {
        const response = await getFeedbacks();
        const feedbacks = response.feedbacks || [];

        if (feedbacks.length === 0) {
            moderationTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">Нет отзывов на модерации</td></tr>`;
            publishedTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">Нет одобренных отзывов</td></tr>`;
            countElement.textContent = '0';
            return;
        }

        let totalCount = 0;

        feedbacks.forEach(feedback => {
            const dateStr = new Date(feedback.created_at).toLocaleDateString('ru-RU');
            const statusText = getStatusText(feedback.status);
            const statusClass = getStatusClass(feedback.status);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${feedback.id}</td>
                <td>${feedback.full_name}</td>
                <td>${feedback.text}</td>
                <td>${dateStr}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    ${feedback.status === 'moder' ? 
                        `<button class="action-btn approve-btn" data-id="${feedback.id}" title="Одобрить">
                            <i class="fas fa-check"></i>
                        </button>` : ''
                    }
                    <button class="action-btn delete-btn" data-id="${feedback.id}" title="Удалить">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;

            // Добавляем в соответствующую таблицу
            if (feedback.status === 'moder') {
                moderationTbody.appendChild(row);
            } else if (feedback.status === 'published') {
                publishedTbody.appendChild(row);
            }

            totalCount++;
        });

        // Добавляем обработчики событий
        addEventListeners();

        countElement.textContent = totalCount.toString();

    } catch (err) {
        moderationTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:red;">Ошибка загрузки отзывов</td></tr>`;
        publishedTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:red;">Ошибка загрузки отзывов</td></tr>`;
        console.error('Ошибка загрузки отзывов:', err);
    }
}

// Функция для получения текста статуса
function getStatusText(status) {
    switch (status) {
        case 'moder': return 'На модерации';
        case 'published': return 'Одобрен';
        default: return status;
    }
}

// Функция для получения CSS класса статуса
function getStatusClass(status) {
    switch (status) {
        case 'moder': return 'status-moder';
        case 'published': return 'status-published';
        default: return 'status-default';
    }
}

// Добавление обработчиков событий для кнопок
function addEventListeners() {
    // Обработчики для кнопок одобрения
    document.querySelectorAll('.approve-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const feedbackId = btn.getAttribute('data-id');
            
            if (!confirm('Одобрить этот отзыв?')) return;

            try {
                await updateFeedback(feedbackId, { status: 'published' });
                alert('Отзыв одобрен');
                await loadFeedbacks();
            } catch (err) {
                alert('Ошибка при одобрении отзыва');
                console.error(err);
            }
        });
    });

    // Обработчики для кнопок удаления
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            const feedbackId = btn.getAttribute('data-id');
            
            if (!confirm('Удалить этот отзыв?')) return;

            try {
                await deleteFeedback(feedbackId);
                alert('Отзыв удален');
                await loadFeedbacks();
            } catch (err) {
                alert('Ошибка при удалении отзыва');
                console.error(err);
            }
        });
    });
}

// Инициализация модуля
export function setupFeedback() {
    if (!document.getElementById('feedback-section')) return;

    // Загружаем отзывы при инициализации
    loadFeedbacks();
}
