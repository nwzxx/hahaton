import { logout } from './api.js';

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

        if (!username || !password) {
            showError('Пожалуйста, заполните все поля', form);
            return;
        }

        const user = users.find(u => u.username === username && u.password === password);
        if (!user) {
            showError('Неверное имя пользователя или пароль', form);
            return;
        }

        localStorage.setItem('adminToken', 'mock-token'); // Для простоты, можно расширить потом
        await showAdminPanel(user);
    });

    const authToken = localStorage.getItem('adminToken');
    if (authToken && users.length > 0) {
        showAdminPanel(users[0]);
    }

    const logoutBtn = document.getElementById('logout-btn');
    logoutBtn.addEventListener('click', () => {
        if (confirm('Вы уверены, что хотите выйти?')) {
            logout();
            window.location.reload();
        }
    });
}