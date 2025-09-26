const API_BASE_URL = 'https://flebo-site-api.dmitryx.ru/api/v1';
let authToken = localStorage.getItem('adminToken') || 'mock-token';

// Мок данных только для пользователя
const mockData = {
    users: [
        {
            id: 1,
            username: 'admin',
            email: 'admin@example.com',
            password: '123456',  // например, храним в открытом виде для мока
            is_superuser: true,
            is_staff: true
        }
    ]
};

// Общая функция для запросов с моками (только для /auth)
async function makeRequest(url, method = 'GET', body = null, isFormData = false) {
    console.log(`Mock request: ${method} ${url}`, body);

    await new Promise(resolve => setTimeout(resolve, 500));

    // Регистрация
    if (url === '/auth/signup/' && method === 'POST') {
        const newUser = {
            id: mockData.users.length + 1,
            username: body.username,
            email: body.email,
            is_superuser: true,
            is_staff: true
        };
        mockData.users.push(newUser);
        return {
            ...newUser,
            access_token: 'mock-access-token-' + Math.random().toString(36).substr(2)
        };
    }

    // Вход
    if (url === '/auth/login/' && method === 'POST') {
        const user = mockData.users.find(u => u.username === body.username);
        if (!user) {
            throw new Error('Пользователь не найден');
        }
        if (user.password !== body.password) {
            throw new Error('Неверный пароль');
        }
        return {
            access_token: 'mock-access-token-' + Math.random().toString(36).substr(2)
        };
}

    // Текущий пользователь
    if (url === '/auth/users/me/' && method === 'GET') {
        return mockData.users[0];
    }

    // Для остальных запросов — просто бросаем ошибку, чтобы не использовать мок
    throw new Error(`Endpoint ${url} not mocked`);
}

// API функции для пользователя (с моками)
export async function register(username, email, password) {
    return makeRequest('/auth/signup/', 'POST', {
        username,
        email,
        password,
        is_superuser: true,
        is_staff: true
    });
}

export async function login(username, password) {
    const response = await makeRequest('/auth/login/', 'POST', {
        username,
        password
    });
    
    authToken = response.access_token;
    localStorage.setItem('adminToken', authToken);
    return response;
}

export function logout() {
    localStorage.removeItem('adminToken');
    authToken = null;
}

export async function getCurrentUser() {
    return makeRequest('/auth/users/me/', 'GET');
}

// Реальная функция смены пароля через API
export async function changePassword(currentPassword, newPassword) {
    try {
        // Сначала получаем пользователей для проверки текущего пароля
        const usersResponse = await fetch('https://flebo-site-api.dmitryx.ru/password/users', {
            method: 'GET',
            headers: {
                'accept': 'application/json'
            }
        });
        
        if (!usersResponse.ok) {
            throw new Error(`Ошибка получения данных пользователей: ${usersResponse.status}`);
        }
        
        const usersData = await usersResponse.json();
        const adminUser = usersData.users.find(u => u.username === 'admin');
        
        if (!adminUser) {
            throw new Error('Пользователь admin не найден');
        }
        
        if (adminUser.password !== currentPassword) {
            throw new Error('Текущий пароль неверен');
        }
        
        // Отправляем PUT запрос для обновления пароля
        const response = await fetch(`https://flebo-site-api.dmitryx.ru/password/users/admin`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'accept': 'application/json'
            },
            body: JSON.stringify({
                id: adminUser.id,
                username: 'admin',
                password: newPassword
            })
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Ошибка обновления пароля: ${response.status} - ${errorText}`);
        }
        
        return { success: true };
    } catch (error) {
        console.error('Ошибка смены пароля:', error);
        throw error;
    }
}


// РЕАЛЬНЫЕ функции для сертификатов, галереи и фото — обращаются к настоящему API

export async function getCertificates() {
    const res = await fetch(`${API_BASE_URL}/docs/`, {
        headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) throw new Error('Ошибка загрузки сертификатов');
    return res.json();
}

export async function uploadCertificate(file, title = '', description = '') {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    if (description) formData.append('description', description);
    
    const res = await fetch(`${API_BASE_URL}/docs/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: formData
    });
    if (!res.ok) throw new Error('Ошибка загрузки сертификата');
    return res.json();
}

export async function deleteCertificate(id) {
    const res = await fetch(`${API_BASE_URL}/docs/${id}/`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) throw new Error('Ошибка удаления сертификата');
    return res.json();
}

export async function getGallery() {
    const res = await fetch(`${API_BASE_URL}/gallery/`, {
        headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) throw new Error('Ошибка загрузки сертификатов');
    return res.json();
}

export async function uploadGallery(file, title = '', description = '') {
    const formData = new FormData();
    formData.append('file', file);
    if (title) formData.append('title', title);
    if (description) formData.append('description', description);
    
    const res = await fetch(`${API_BASE_URL}/docs/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
        body: formData
    });
    if (!res.ok) throw new Error('Ошибка загрузки сертификата');
    return res.json();
}

export async function deleteGallery(id) {
    const res = await fetch(`${API_BASE_URL}/docs/${id}/`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${authToken}` }
    });
    if (!res.ok) throw new Error('Ошибка удаления сертификата');
    return res.json();
}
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