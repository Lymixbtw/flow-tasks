// Добавьте этот скрипт в самый конец перед закрывающим тегом </body>

<
script >
    // Добавление кнопки мобильного меню и оверлея
    (function addMobileSupport() {
        // Ждем загрузки приложения
        setTimeout(() => {
            const sidebar = document.querySelector('.w-72.bg-white.border-r');
            if (!sidebar) return;

            // Создаем кнопку меню
            const menuBtn = document.createElement('button');
            menuBtn.className = 'menu-btn';
            menuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
            menuBtn.style.cssText = 'position:fixed;top:15px;left:15px;z-index:1001;background:#7c3aed;color:white;width:45px;height:45px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,0.2);border:none;';
            document.body.appendChild(menuBtn);

            // Создаем оверлей
            const overlay = document.createElement('div');
            overlay.className = 'mobile-overlay';
            document.body.appendChild(overlay);

            // Функция открытия/закрытия меню
            function toggleMenu() {
                sidebar.classList.toggle('open');
                overlay.classList.toggle('open');
                document.body.style.overflow = sidebar.classList.contains('open') ? 'hidden' : '';
            }

            // Обработчики
            menuBtn.onclick = toggleMenu;
            overlay.onclick = toggleMenu;

            // Закрываем меню при клике на ссылки внутри
            sidebar.querySelectorAll('.nav-item, .purple-btn').forEach(el => {
                el.addEventListener('click', () => {
                    sidebar.classList.remove('open');
                    overlay.classList.remove('open');
                    document.body.style.overflow = '';
                });
            });

            // Проверяем ширину экрана при загрузке
            function checkWidth() {
                if (window.innerWidth > 768) {
                    sidebar.classList.remove('open');
                    overlay.classList.remove('open');
                    document.body.style.overflow = '';
                }
            }

            window.addEventListener('resize', checkWidth);
        }, 500)
    })(); <
/script>