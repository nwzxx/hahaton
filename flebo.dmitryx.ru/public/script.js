// Мобильное меню
const navToggle = document.getElementById('navToggle');
const mainNav = document.getElementById('mainNav');

if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
        mainNav.classList.toggle('active');
        navToggle.innerHTML = mainNav.classList.contains('active') ? 
            '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });
}

// Плавная прокрутка
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        const target = document.querySelector(targetId);
        
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 100,
                behavior: 'smooth'
            });
            
            // Закрытие меню
            if (mainNav && mainNav.classList.contains('active')) {
                mainNav.classList.remove('active');
                navToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        }
    });
});
function updateThemeButton(theme) {
    const icon = document.querySelector('#themeToggle i');
    const text = document.querySelector('.theme-text');
    
    if (theme === 'dark') {
        icon.classList.replace('fa-moon', 'fa-sun');
        if (text) text.textContent = 'Светлая тема';
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
        if (text) text.textContent = 'Темная тема';
    }
    
    // Адаптация для мобильных устройств
    if (window.innerWidth <= 768) {
        const themeToggle = document.getElementById('themeToggle');
        themeToggle.addEventListener('mouseenter', () => {
            const text = document.querySelector('.theme-text');
            if (text) {
                text.style.display = 'block';
            }
        });
        
        themeToggle.addEventListener('mouseleave', () => {
            const text = document.querySelector('.theme-text');
            if (text) {
                text.style.display = 'none';
            }
        });
    }
}

// Переключение темы с улучшенной логикой
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Проверяем сохраненную тему или системные настройки
    const savedTheme = localStorage.getItem('theme');
    const systemTheme = prefersDarkScheme.matches ? 'dark' : 'light';
    const initialTheme = savedTheme || systemTheme;
    
    // Применяем начальную тему
    body.setAttribute('data-theme', initialTheme);
    updateThemeButton(initialTheme);
    
    // Обработчик клика по кнопке
    themeToggle.addEventListener('click', () => {
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeButton(newTheme);
    });
    
    // Следим за изменением системных настроек темы
    prefersDarkScheme.addListener((e) => {
        if (!localStorage.getItem('theme')) {
            const newTheme = e.matches ? 'dark' : 'light';
            body.setAttribute('data-theme', newTheme);
            updateThemeButton(newTheme);
        }
    });
}

function updateThemeButton(theme) {
    const icon = document.querySelector('#themeToggle i');
    const text = document.querySelector('.theme-text');
    
    if (theme === 'dark') {
        icon.classList.replace('fa-moon', 'fa-sun');
        text.textContent = 'Светлая тема';
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
        text.textContent = 'Темная тема';
    }
}

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    
    // Остальная инициализация (слайдеры, анимации и т.д.)
    // ...
});

// Остальные функции из предыдущего кода
// ...


async function loadPhotoGallery() {
    const container = document.querySelector('.gallery-container');
    if (!container) return;

    try {
        const response = await fetch('https://flebo-site-api.dmitryx.ru/api/v1/gallery/');
        if (!response.ok) throw new Error('Ошибка сети');

        const data = await response.json();

        if (!data.gallery || !Array.isArray(data.gallery) || data.gallery.length === 0) {
            container.innerHTML = '<p>Галерея пуста.</p>';
            return;
        }

        // Группируем фото по title (названию группы)
        const groupsMap = new Map();

        data.gallery.forEach(item => {
            const groupTitle = item.title || 'Рабочие моменты';
            if (!groupsMap.has(groupTitle)) {
                groupsMap.set(groupTitle, []);
            }
            groupsMap.get(groupTitle).push(item);
        });

        container.innerHTML = '';

        groupsMap.forEach((photos, groupTitle) => {
            const groupDiv = document.createElement('div');
            groupDiv.className = 'gallery-group';

            const groupHeader = document.createElement('h3');
            groupHeader.className = 'gallery-group-title';
            groupHeader.textContent = groupTitle;
            groupDiv.appendChild(groupHeader);

            const gridDiv = document.createElement('div');
            gridDiv.className = 'gallery-grid';

            photos.forEach(photo => {
                const imgSrc = `https://flebo-site-api.dmitryx.ru/api/v1/gallery/image/${photo.filename}`;
                const altText = photo.original_filename || '';

                const itemDiv = document.createElement('div');
                itemDiv.className = 'gallery-item';

                itemDiv.innerHTML = `
                    <img src="${imgSrc}" alt="${altText}" class="gallery-img" loading="lazy">
                    <div class="gallery-overlay">
                        <a href="${imgSrc}" class="gallery-zoom" data-fancybox="gallery-${groupTitle.replace(/\s+/g, '-').toLowerCase()}" data-caption="${altText}">
                            <i class="fas fa-expand"></i>
                        </a>
                    </div>
                `;

                gridDiv.appendChild(itemDiv);
            });

            groupDiv.appendChild(gridDiv);
            container.appendChild(groupDiv);
        });

        // Инициализация fancybox
        if (typeof Fancybox !== 'undefined') {
            Fancybox.bind("[data-fancybox]", {
                Thumbs: false,
                Toolbar: true,
                Images: { zoom: true },
            });
        }
    } catch (error) {
        console.error('Ошибка загрузки галереи:', error);
        container.innerHTML = '<p>Ошибка при загрузке галереи.</p>';
    }
}

// Слайдер сертификатов
function initCertificatesSlider() {
    const container = document.getElementById('certificates-container');
    const prevBtn = document.querySelector('.cert-prev');
    const nextBtn = document.querySelector('.cert-next');
    const dotsContainer = document.querySelector('.cert-dots');
    
    if (!container || !prevBtn || !nextBtn || !dotsContainer) return;

    let currentSlide = 0;
    let slides = [];
    let dots = [];
    let isAnimating = false;

    // Загрузка сертификатов с API
    fetch("https://flebo-site-api.dmitryx.ru/api/v1/certificate/")
        .then((res) => res.json())
        .then((data) => {
            if (data.certificates && data.certificates.length > 0) {
                // Создаем слайды
                data.certificates.forEach((cert, index) => {
                    const imgSrc = `https://flebo-site-api.dmitryx.ru/api/v1/certificate/image/${cert.filename}`;
                    const altText = cert.original_filename || "Сертификат";

                    const slide = document.createElement("div");
                    slide.className = "certificate-card";
                    slide.innerHTML = `
                        <div class="certificate-img">
                            <img src="${imgSrc}" alt="${altText}" loading="lazy">
                            <div class="certificate-overlay">
                                <a href="${imgSrc}" class="certificate-zoom" data-fancybox="certificates">
                                    <i class="fas fa-search-plus"></i>
                                </a>
                            </div>
                        </div>
                        <div class="certificate-info">
                            <p>${cert.title || 'Сертификат'}</p>
                            <p>Загружено: ${new Date(cert.upload_time).toLocaleDateString()}</p>
                        </div>
                    `;
                    container.appendChild(slide);
                    slides.push(slide);
                });

                // Создаем точки навигации
                slides.forEach((_, index) => {
                    const dot = document.createElement("span");
                    dot.className = "cert-dot";
                    dot.addEventListener("click", () => goToSlide(index));
                    dotsContainer.appendChild(dot);
                    dots.push(dot);
                });

                // Инициализация
                updateSlider();
                initFancybox(); // Инициализируем fancybox для увеличения изображений

                // Обработчики кнопок
                prevBtn.addEventListener("click", () => {
                    if (!isAnimating) {
                        goToSlide(currentSlide - 1);
                    }
                });

                nextBtn.addEventListener("click", () => {
                    if (!isAnimating) {
                        goToSlide(currentSlide + 1);
                    }
                });

                // Обработчик изменения размера окна
                window.addEventListener("resize", () => {
                    goToSlide(currentSlide);
                });
            } else {
                container.innerHTML = "<p>Сертификаты не найдены.</p>";
            }
        })
        .catch((error) => {
            console.error("Ошибка при загрузке сертификатов:", error);
            container.innerHTML = "<p>Ошибка при загрузке сертификатов.</p>";
        });

    // Функция перехода к слайду
    function goToSlide(index) {
        if (isAnimating || slides.length === 0) return;
        
        isAnimating = true;
        
        // Корректируем индекс для циклической навигации
        currentSlide = (index + slides.length) % slides.length;
        
        // Прокрутка к слайду
        const slideWidth = slides[0].offsetWidth;
        container.scrollTo({
            left: currentSlide * slideWidth,
            behavior: "smooth"
        });
        
        // Обновление состояния после завершения анимации
        setTimeout(() => {
            updateSlider();
            isAnimating = false;
        }, 500);
    }

    // Обновление состояния слайдера
    function updateSlider() {
        // Обновляем активную точку
        dots.forEach((dot, index) => {
            dot.classList.toggle("active", index === currentSlide);
        });
        
        // Отключаем/включаем кнопки навигации при необходимости
        prevBtn.disabled = false;
        nextBtn.disabled = false;
    }
}

// Инициализация слайдера при загрузке страницы
document.addEventListener("DOMContentLoaded", () => {
    initCertificatesSlider();
});

// Инициализация fancybox
function initFancybox() {
    if (typeof Fancybox !== 'undefined') {
        Fancybox.bind("[data-fancybox]", {
            Thumbs: false,
            Toolbar: true,
            Images: {
                zoom: true,
            },
        });
    }
}


// Слайдер отзывов
function initTestimonialsSlider() {
    const testimonials = document.querySelectorAll('.testimonial');
    const dots = document.querySelectorAll('.slider-dot');
    
    if (!testimonials.length || !dots.length) return;
    
    let currentSlide = 0;

    function showSlide(index) {
        testimonials.forEach(testimonial => testimonial.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        testimonials[index].classList.add('active');
        dots[index].classList.add('active');
        currentSlide = index;
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => showSlide(index));
    });

    // Автоматическая смена слайдов
    setInterval(() => {
        let nextSlide = (currentSlide + 1) % testimonials.length;
        showSlide(nextSlide);
    }, 5000);
}
// Обработчик формы отзывов
function initReviewForm() {
    const form = document.getElementById('reviewForm');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('reviewName').value.trim();
        const text = document.getElementById('reviewText').value.trim();
        const rating = form.querySelector('input[name="rating"]:checked').value;
        
        if (!name || !text) {
            alert('Пожалуйста, заполните все обязательные поля');
            return;
        }
        
        // Здесь можно добавить отправку данных на сервер
        // Например: sendReviewToServer({ name, text, rating });
        
        // Покажем временное сообщение об успехе
        const successMsg = document.createElement('div');
        successMsg.className = 'review-success';
        successMsg.innerHTML = `
            <p>Спасибо за ваш отзыв!</p>
            <p>После проверки он появится в разделе отзывов.</p>
        `;
        form.parentNode.insertBefore(successMsg, form.nextSibling);
        form.style.display = 'none';
        
        // Очистим форму
        form.reset();
        
        // Через 5 секунд вернем форму
        setTimeout(() => {
            form.style.display = 'block';
            successMsg.remove();
        }, 5000);
    });
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    initReviewForm();
    loadPhotoGallery();
    // ... остальной код инициализации ...
});
// Добавим в функцию initReviewForm() перед обработчиком submit:
const nameInput = document.getElementById('reviewName');
const textInput = document.getElementById('reviewText');

nameInput.addEventListener('input', function() {
    if (this.value.length > 50) {
        this.value = this.value.slice(0, 50);
    }
});

textInput.addEventListener('input', function() {
    if (this.value.length > 1000) {
        this.value = this.value.slice(0, 1000);
        alert('Максимальная длина отзыва - 1000 символов');
    }
});
// Кнопка "Наверх"
function initBackToTop() {
    const backToTop = document.getElementById('backToTop');
    const header = document.getElementById('header');
    
    if (!backToTop || !header) return;
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTop.classList.add('active');
        } else {
            backToTop.classList.remove('active');
        }
        
        // Эффект хедера при скролле
        if (window.pageYOffset > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// Анимация элементов при скролле
function initScrollAnimations() {
    const animateOnScroll = () => {
        const elements = document.querySelectorAll('.service-card, .about-img, .contact-item, .price-card, .advantage-card, .press-video, .doctor-card');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;
            
            if (elementPosition < screenPosition) {
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }
        });
    };

    // Инициализация анимации
    window.addEventListener('scroll', animateOnScroll);
    window.addEventListener('load', () => {
        document.querySelectorAll('.service-card, .about-img, .contact-item, .price-card, .advantage-card, .press-video, .doctor-card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'all 0.6s ease';
        });
        
        animateOnScroll();
    });
}

// Анимация карточек услуг
function initServiceCards() {
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mouseenter', () => {
            const details = card.querySelector('.service-details');
            if (details) {
                details.style.maxHeight = details.scrollHeight + 'px';
            }
        });
        
        card.addEventListener('mouseleave', () => {
            const details = card.querySelector('.service-details');
            if (details) {
                details.style.maxHeight = '0';
            }
        });
    });
}

// Адаптация высоты карты
function adjustMapHeight() {
    const contactCard = document.querySelector('.contact-card');
    const mapContainer = document.querySelector('.map-container');
    
    if (contactCard && mapContainer) {
        const cardHeight = contactCard.offsetHeight;
        mapContainer.style.minHeight = `${cardHeight}px`;
    }
}

// Инициализация всех функций
document.addEventListener('DOMContentLoaded', function() {
    initCertSlider();
    initFancybox();
    initTestimonialsSlider();
    initBackToTop();
    initScrollAnimations();
    initServiceCards();
    initPressSection();
    initDoctorsSection();
    adjustMapHeight();
    
    // Проверка API
    fetchDataFromAPI().then(data => {
        if (data) {
            console.log('API data loaded successfully');
        }
    });
});

window.addEventListener('load', function() {
    adjustMapHeight();
});

window.addEventListener('resize', adjustMapHeight);

// Функции для секций прессы и врачей
function initPressSection() {
    const pressSection = document.querySelector('.press');
    if (!pressSection) return;

    const pressVideos = document.querySelectorAll('.press-video');
    
    pressVideos.forEach(video => {
        video.style.opacity = '0';
        video.style.transform = 'translateY(30px)';
        video.style.transition = 'all 0.6s ease';
        video.style.visibility = 'visible';
    });

    const animatePressOnScroll = () => {
        const sectionPosition = pressSection.getBoundingClientRect().top;
        const screenPosition = window.innerHeight / 1.3;
        
        if (sectionPosition < screenPosition) {
            pressVideos.forEach((video, index) => {
                setTimeout(() => {
                    video.style.opacity = '1';
                    video.style.transform = 'translateY(0)';
                }, index * 200);
            });
            window.removeEventListener('scroll', animatePressOnScroll);
        }
    };

    window.addEventListener('scroll', animatePressOnScroll);
    animatePressOnScroll();
}

function initDoctorsSection() {
    const doctorsSection = document.querySelector('.doctors');
    if (!doctorsSection) return;

    const doctorCards = document.querySelectorAll('.doctor-card');
    
    doctorCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease';
        card.style.visibility = 'visible';
    });

    const animateDoctorsOnScroll = () => {
        const sectionPosition = doctorsSection.getBoundingClientRect().top;
        const screenPosition = window.innerHeight / 1.3;
        
        if (sectionPosition < screenPosition) {
            doctorCards.forEach((card, index) => {
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, index * 200);
            });
            window.removeEventListener('scroll', animateDoctorsOnScroll);
        }
    };

    window.addEventListener('scroll', animateDoctorsOnScroll);
    animateDoctorsOnScroll();
}

document.addEventListener('DOMContentLoaded', function () {
  const FEEDBACK_API = 'https://flebo-site-api.dmitryx.ru/api/v1/feedback/';
  let currentSlide = 0;
  let slideInterval;

  // Загрузка отзывов
  async function loadTestimonials() {
    try {
      const res = await fetch(FEEDBACK_API);
      const data = await res.json();

      const container = document.querySelector('.testimonials-slider');
      const sliderNav = document.createElement('div');
      sliderNav.className = 'slider-nav';
      
      // Удаляем только старые отзывы и навигацию, а не всю разметку
      const oldTestimonials = container.querySelectorAll('.testimonial');
      const oldNav = container.querySelector('.slider-nav');
      oldTestimonials.forEach(el => el.remove());
      if (oldNav) oldNav.remove();

      let published = data.feedbacks.filter(f => f.status === 'published');
      
      // Создаем слайды
      published.forEach((item, index) => {
        const testimonial = document.createElement('div');
        testimonial.className = 'testimonial' + (index === 0 ? ' active' : '');
        testimonial.innerHTML = `
          <div class="testimonial-text">
            <p>${item.text}</p>
          </div>
          <div class="testimonial-author">
            <div class="author-name">${item.full_name}</div>
            <div class="author-position">Пациент</div>
          </div>
        `;
        container.insertBefore(testimonial, container.querySelector('.leave-review') || null);
      });

      // Создаем точки навигации
      for (let i = 0; i < published.length; i++) {
        const dot = document.createElement('div');
        dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
        dot.dataset.slide = i;
        dot.addEventListener('click', () => goToSlide(i));
        sliderNav.appendChild(dot);
      }
      
      container.insertBefore(sliderNav, container.querySelector('.leave-review') || null);

      // Запускаем автоматическое перелистывание
      startSliderAutoPlay(published.length);
      
    } catch (err) {
      console.error('Ошибка загрузки отзывов:', err);
    }
  }

  // Переход к конкретному слайду
  function goToSlide(index) {
    const testimonials = document.querySelectorAll('.testimonial');
    const dots = document.querySelectorAll('.slider-dot');
    
    if (index >= testimonials.length || index < 0) return;
    
    currentSlide = index;
    
    testimonials.forEach(testimonial => testimonial.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    testimonials[index].classList.add('active');
    dots[index].classList.add('active');
    
    // Сбросить таймер автоматического перелистывания
    resetSliderAutoPlay();
  }

  // Автоматическое перелистывание слайдов
  function startSliderAutoPlay(slideCount) {
    if (slideInterval) clearInterval(slideInterval);
    
    slideInterval = setInterval(() => {
      currentSlide = (currentSlide + 1) % slideCount;
      goToSlide(currentSlide);
    }, 5000); // Меняем слайд каждые 5 секунд
  }

  // Сбросить таймер автоматического перелистывания
  function resetSliderAutoPlay() {
    if (slideInterval) {
      clearInterval(slideInterval);
      const testimonials = document.querySelectorAll('.testimonial');
      startSliderAutoPlay(testimonials.length);
    }
  }

  // Отправка отзыва
  const reviewForm = document.getElementById('reviewForm');
  reviewForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const name = document.getElementById('reviewName').value.trim();
    const text = document.getElementById('reviewText').value.trim();

    if (!name || !text) return;

    try {
      const res = await fetch(FEEDBACK_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          full_name: name,
          text: text
        })
      });

      if (!res.ok) throw new Error('Ошибка при отправке');

      // После успешной отправки перезагружаем отзывы
      await loadTestimonials();
      
      // Показываем сообщение об успехе
      const successMsg = document.createElement('div');
      successMsg.className = 'review-success';
      successMsg.innerHTML = `
        <p>Спасибо за ваш отзыв!</p>
        <p>После проверки он появится в разделе отзывов.</p>
      `;
      
      // Вставляем сообщение перед формой
      reviewForm.parentNode.insertBefore(successMsg, reviewForm);
      
      // Через 5 секунд убираем сообщение
      setTimeout(() => {
        successMsg.remove();
      }, 5000);
      
      // Очищаем форму
      reviewForm.reset();
      
    } catch (err) {
      console.error('Ошибка при отправке отзыва:', err);
      alert('Произошла ошибка при отправке отзыва.');
    }
  });

  // Запустить при загрузке страницы
  loadTestimonials();
});

// Инициализация галереи
function initGallerySlider() {
    const slider = document.querySelector('.gallery-slider');
    const prevBtn = document.querySelector('.gallery-prev');
    const nextBtn = document.querySelector('.gallery-next');
    const dotsContainer = document.querySelector('.gallery-dots');
    
    if (!slider || !prevBtn || !nextBtn || !dotsContainer) return;

    let currentSlide = 0;
    let slides = [];
    let dots = [];
    let slideWidth = 0;
    let isAnimating = false;

    // Загрузка фотографий с API
    fetch("https://flebo-site-api.dmitryx.ru/api/v1/gallery/")
        .then((res) => res.json())
        .then((data) => {
            if (data.gallery && data.gallery.length > 0) {
                // Создаем слайды
                data.gallery.forEach((photo, index) => {
                    const imgSrc = `https://flebo-site-api.dmitryx.ru/api/v1/gallery/image/${photo.filename}`;
                    const altText = photo.original_filename || "Фото из галереи";

                    const slide = document.createElement("div");
                    slide.className = "gallery-slide";
                    slide.innerHTML = `
                        <a href="${imgSrc}" data-fancybox="gallery" data-caption="${altText}">
                            <img src="${imgSrc}" alt="${altText}" loading="lazy">
                        </a>
                    `;
                    slider.appendChild(slide);
                    slides.push(slide);
                });

                // Создаем точки навигации
                slides.forEach((_, index) => {
                    const dot = document.createElement("div");
                    dot.className = "gallery-dot";
                    dot.addEventListener("click", () => goToSlide(index));
                    dotsContainer.appendChild(dot);
                    dots.push(dot);
                });

                // Инициализация
                updateSlider();
                initFancybox();

                // Обработчики кнопок
                prevBtn.addEventListener("click", () => {
                    if (!isAnimating) {
                        goToSlide(currentSlide - 1);
                    }
                });

                nextBtn.addEventListener("click", () => {
                    if (!isAnimating) {
                        goToSlide(currentSlide + 1);
                    }
                });

                // Обработчик изменения размера окна
                window.addEventListener("resize", () => {
                    goToSlide(currentSlide);
                });

                // Автопрокрутка
                setInterval(() => {
                    if (!isAnimating) {
                        goToSlide(currentSlide + 1);
                    }
                }, 5000);
            } else {
                slider.innerHTML = "<p>Фотографии не найдены.</p>";
            }
        })
        .catch((error) => {
            console.error("Ошибка при загрузке галереи:", error);
            slider.innerHTML = "<p>Ошибка при загрузке галереи.</p>";
        });

    // Функция перехода к слайду
    function goToSlide(index) {
        if (isAnimating || slides.length === 0) return;
        
        isAnimating = true;
        
        // Корректируем индекс для циклической навигации
        currentSlide = (index + slides.length) % slides.length;
        
        // Обновляем активные слайды
        slides.forEach((slide, i) => {
            slide.classList.toggle("active", i === currentSlide);
        });
        
        // Прокрутка к слайду
        slideWidth = slides[0].offsetWidth + 20; // + gap
        slider.scrollTo({
            left: currentSlide * slideWidth,
            behavior: "smooth"
        });
        
        // Обновление состояния после завершения анимации
        setTimeout(() => {
            updateSlider();
            isAnimating = false;
        }, 500);
    }

    // Обновление состояния слайдера
    function updateSlider() {
        // Обновляем активную точку
        dots.forEach((dot, index) => {
            dot.classList.toggle("active", index === currentSlide);
        });
    }
}

// Вызов функции при загрузке страницы
document.addEventListener("DOMContentLoaded", () => {
    initGallerySlider();
});
// document.addEventListener("DOMContentLoaded", () => {
//     const container = document.getElementById("certificates-container");

//     fetch("https://flebo-site-api.dmitryx.ru/api/v1/certificate/")
//         .then((res) => res.json())
//         .then((data) => {
//             if (data.certificates && data.certificates.length > 0) {
//                 data.certificates.forEach((cert) => {
//                     const imgSrc = `https://flebo-site-api.dmitryx.ru/api/v1/certificate/image/${cert.filename}`;
//                     const altText = cert.original_filename || "Сертификат";

//                     const card = document.createElement("div");
//                     card.className = "certificate-card";
//                     card.innerHTML = `
//                         <div class="certificate-img">
//                             <img src="${imgSrc}" alt="${altText}">
//                             <div class="certificate-overlay">
//                                 <a href="${imgSrc}" class="certificate-zoom" data-fancybox="certificates">
//                                     <i class="fas fa-search-plus"></i>
//                                 </a>
//                             </div>
//                         </div>
//                         <div class="certificate-info">
                        
//                             <p>Загружено: ${new Date(cert.upload_time).toLocaleDateString()}</p>
//                         </div>
//                     `;
//                     container.appendChild(card);
//                 });

//                 // Fancybox инициализация (если используешь)
//                 if (window.Fancybox) {
//                     Fancybox.bind("[data-fancybox='certificates']");
//                 }

//                 // Если есть слайдер — инициализируй его здесь
//                 // Пример: initSlider();
//             } else {
//                 container.innerHTML = "<p>Сертификаты не найдены.</p>";
//             }
//         })
//         .catch((error) => {
//             console.error("Ошибка при загрузке сертификатов:", error);
//             container.innerHTML = "<p>Ошибка при загрузке сертификатов.</p>";
//         });
// });






// Функция для работы с API
async function fetchDataFromAPI() {
    try {
        const response = await fetch('https://flebo-site-api.dmitryx.ru');
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        console.log('Data from API:', data);
        return data;
    } catch (error) {
        console.error('Error fetching data:', error);
        return null;
    }
}

// Функция для переключения логотипа
function updateLogoTheme() {
    const logo = document.querySelector('.logo-svg');
    const theme = document.documentElement.getAttribute('data-theme');
    
    if (theme === 'dark') {
        logo.src = logo.dataset.logoDark; // Темный логотип
    } else {
        logo.src = logo.dataset.logoLight; // Светлый логотип
    }
}

// Вызываем при загрузке и переключении темы
updateLogoTheme();

// Наблюдаем за изменением темы (если используется переключатель)
const observer = new MutationObserver(() => {
    updateLogoTheme();
});

observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
});
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    if (currentTheme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}
function checkSavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    if (currentTheme === 'dark') {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}
function checkSavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}



