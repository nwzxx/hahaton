const API_BASE_URL = 'https://flebo-site-api.dmitryx.ru/api/v1';
let authToken = localStorage.getItem('adminToken') || 'mock-token';

// API функции для отзывов
export async function getFeedbacks() {
    const res = await fetch(`${API_BASE_URL}/feedback/`, {
        headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) throw new Error('Ошибка загрузки отзывов');
    return res.json();
}
export async function updateFeedback(id, data) {
    const res = await fetch(`${API_BASE_URL}/feedback/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Ошибка обновления отзыва');
    return res.json();
}

export async function deleteFeedback(id) {
    const res = await fetch(`${API_BASE_URL}/feedback/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) throw new Error('Ошибка удаления отзыва');
    return res.json();
} 