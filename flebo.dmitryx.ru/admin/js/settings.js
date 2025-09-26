import { changePassword } from './api.js';

export function setupChangePassword() {
    const form = document.getElementById('change-password-form');
    if (!form) return;

    const currentPasswordInput = document.getElementById('current-password');
    const newPasswordInput = document.getElementById('new-password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const messageBox = document.getElementById('change-password-message');
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        messageBox.textContent = '';
        messageBox.style.color = '';

        const currentPassword = currentPasswordInput.value.trim();
        const newPassword = newPasswordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();

        // Валидация
        if (!currentPassword || !newPassword || !confirmPassword) {
            messageBox.textContent = 'Пожалуйста, заполните все поля.';
            messageBox.style.color = 'red';
            return;
        }
        if (newPassword.length < 6) {
            messageBox.textContent = 'Новый пароль должен быть не короче 6 символов.';
            messageBox.style.color = 'red';
            return;
        }
        if (newPassword !== confirmPassword) {
            messageBox.textContent = 'Новый пароль и подтверждение не совпадают.';
            messageBox.style.color = 'red';
            return;
        }

        // Показываем индикатор загрузки
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Смена пароля...';
        submitBtn.disabled = true;

        try {
            await changePassword(currentPassword, newPassword);
            messageBox.textContent = 'Пароль успешно изменён.';
            messageBox.style.color = 'green';
            form.reset();
        } catch (error) {
            messageBox.textContent = `Ошибка смены пароля: ${error.message || 'Попробуйте ещё раз.'}`;
            messageBox.style.color = 'red';
            console.error(error);
        } finally {
            // Восстанавливаем кнопку
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}
