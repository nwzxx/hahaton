import { setupAuth } from './userAuth.js';
import { setupCertificates, loadCertificates } from './certificates.js';
import { setupGallery, loadGallery } from './gallery.js';
import { setupFeedback } from './feedback.js';
import { loadFeedbacks } from './feedback.js';
import { setupChangePassword } from './settings.js';

// Загрузка данных пользователей при авторизации
import { fetchUsers } from './userAuth.js';

// Глобально сохраняем список пользователей
window.adminUsers = [];
 
// Загрузка при запуске
document.addEventListener('DOMContentLoaded', async () => {
    try {
        window.adminUsers = await fetchUsers();
        setupAuth(window.adminUsers);
        setupCertificates();
        setupGallery();
        setupFeedback();
        setupChangePassword();
        setupMenuNavigation();
    } catch (error) {
        console.error('Ошибка инициализации приложения:', error);
    }
});

function setupMenuNavigation() {
    const menuItems = document.querySelectorAll('.menu-item');
    const sections = document.querySelectorAll('.admin-section');

    if (!menuItems.length || !sections.length) {
        console.warn('Элементы навигации не найдены');
        return;
    }

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            // Удаляем активный класс у всех элементов
            menuItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Скрываем все разделы
            sections.forEach(section => {
                section.style.display = 'none';
            });

            // Показываем выбранный раздел
            const sectionId = item.getAttribute('data-section') + '-section';
            const selectedSection = document.getElementById(sectionId);
            if (selectedSection) {
                selectedSection.style.display = 'block';
            }

            // Загружаем данные для секции "Сертификаты"
            if (sectionId === 'certificates-section') {
                loadCertificates();
            }
            
            // Загружаем данные для секции "Галерея"
            if (sectionId === 'gallery-section') {
                loadGallery();
            }
            
            // Загружаем данные для секции "Отзывы"
            if (sectionId === 'feedback-section') {
                loadFeedbacks();
            }
        });
    });

    // По умолчанию показываем dashboard
    const dashboardSection = document.getElementById('dashboard-section');
    if (dashboardSection) {
        dashboardSection.style.display = 'block';
    }
}
