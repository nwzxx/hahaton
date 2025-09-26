import { logout } from './api.js';

// Получение пользователей с API
export async function fetchUsers() {
    try {
        const response = await fetch('https://flebo-site-api.dmitryx.ru/api/v1/password/users', {
            method: 'GET',
            headers: {
                'accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error(`Ошибка загрузки пользователей: ${response.status}`);
        }
        
        const data = await response.json();
        return data.users || [];
    } catch (error) {
        console.error('Ошибка при загрузке пользователей:', error);
        // Fallback на мок данные, если API недоступен
        return [
            {
                id: 0,
                username: 'admin',
                password: '1234567'
            }
        ];
    }
}

// Показать админ-панель
async function showAdminPanel(user) {
    document.getElementById('auth-page').style.display = 'none';
    document.getElementById('admin-panel').style.display = 'flex';
    document.getElementById('admin-greeting').textContent = `Добро пожаловать, ${user.username}`;
}

// Показать сообщение об ошибке
function showError(message, form) {
    const oldErrors = form.querySelectorAll('.error-message');
    oldErrors.forEach(error => error.remove());

    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.style.color = 'red';
    errorElement.style.marginTop = '10px';
    errorElement.textContent = message;
    form.appendChild(errorElement);
}

// Инициализация аутентификации
export function setupAuth(users) {
    const loginForm = document.getElementById('login-form');
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value.trim();
        const submitBtn = form.querySelector('button[type="submit"]');

        if (!username || !password) {
            showError('Пожалуйста, заполните все поля', form);
            return;
        }

        // Показываем индикатор загрузки
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Вход...';
        submitBtn.disabled = true;

        try {
            const user = users.find(u => u.username === username && u.password === password);
            if (!user) {
                showError('Неверное имя пользователя или пароль', form);
                return;
            }

            localStorage.setItem('adminToken', 'mock-token'); // Заменить позже на реальный токен, если нужно
            localStorage.setItem('adminUser', JSON.stringify(user));
            await showAdminPanel(user);
        } catch (error) {
            showError('Ошибка входа: ' + error.message, form);
        } finally {
            // Восстанавливаем кнопку
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    // Автоматический вход, если токен уже есть
    const authToken = localStorage.getItem('adminToken');
    const savedUser = localStorage.getItem('adminUser');

    if (authToken && savedUser) {
        try {
            const parsedUser = JSON.parse(savedUser);
            showAdminPanel(parsedUser);
        } catch (e) {
            console.error('Ошибка чтения пользователя из localStorage', e);
        }
    }

    // Выход
    const logoutBtn = document.getElementById('logout-btn');
    logoutBtn.addEventListener('click', () => {
        if (confirm('Вы уверены, что хотите выйти?')) {
            logout();
            localStorage.removeItem('adminUser');
            window.location.reload();
        }
    });
}
