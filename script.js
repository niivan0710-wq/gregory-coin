// Gregory Coin - Telegram WebApp Game
// Кликер с сохранением прогресса

// Инициализация Telegram WebApp
let Telegram = window.Telegram.WebApp;
Telegram.expand(); // Растянуть на весь экран

// Игровые переменные
let coins = 0;
let clickPower = 1;
let upgrades = 0;

// DOM элементы
const coinCountEl = document.getElementById('coinCount');
const clickPowerEl = document.getElementById('clickPower');
const upgradeCountEl = document.getElementById('upgradeCount');
const upgradePriceEl = document.getElementById('upgradePrice');
const gregoryImg = document.getElementById('gregory');
const floatingNumbersDiv = document.getElementById('floatingNumbers');

// Расчет цены улучшения (растет с каждым улучшением)
function getUpgradePrice() {
    return 50 * (upgrades + 1);
}

// Обновление интерфейса
function updateUI() {
    coinCountEl.textContent = Math.floor(coins);
    clickPowerEl.textContent = clickPower;
    upgradeCountEl.textContent = upgrades;
    upgradePriceEl.textContent = getUpgradePrice();
}

// Создание всплывающей цифры при клике
function createFloatingNumber(x, y, value) {
    const div = document.createElement('div');
    div.className = 'floating-number';
    div.textContent = `+${value}`;
    div.style.left = `${x}px`;
    div.style.top = `${y}px`;
    floatingNumbersDiv.appendChild(div);
    
    // Удаляем элемент после анимации
    setTimeout(() => div.remove(), 600);
}

// Обработка клика по Gregory
function handleClick(event) {
    // Получаем координаты клика относительно картинки
    const rect = gregoryImg.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Добавляем монеты
    coins += clickPower;
    
    // Показываем всплывающую цифру
    createFloatingNumber(x, y, clickPower);
    
    // Обновляем интерфейс
    updateUI();
    
    // Сохраняем прогресс
    saveData();
    
    // Анимация нажатия
    gregoryImg.style.transform = 'scale(0.95)';
    setTimeout(() => {
        gregoryImg.style.transform = 'scale(1)';
    }, 100);
    
    // Вибрация (если поддерживается)
    if (Telegram.HapticFeedback) {
        Telegram.HapticFeedback.impactOccurred('light');
    }
}

// Покупка улучшения
function buyUpgrade() {
    const price = getUpgradePrice();
    
    if (coins >= price) {
        // Списываем монеты
        coins -= price;
        
        // Увеличиваем силу клика
        clickPower++;
        upgrades++;
        
        // Обновляем интерфейс
        updateUI();
        
        // Сохраняем прогресс
        saveData();
        
        // Анимация кнопки
        const btn = document.getElementById('upgradeBtn');
        btn.style.transform = 'scale(0.98)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 100);
        
        // Вибрация при покупке
        if (Telegram.HapticFeedback) {
            Telegram.HapticFeedback.notificationOccurred('success');
        }
    } else {
        // Не хватает монет - эффект ошибки
        const btn = document.getElementById('upgradeBtn');
        btn.style.animation = 'shake 0.3s ease';
        setTimeout(() => {
            btn.style.animation = '';
        }, 300);
        
        // Вибрация при ошибке
        if (Telegram.HapticFeedback) {
            Telegram.HapticFeedback.notificationOccurred('error');
        }
    }
}

// Сохранение данных через Telegram CloudStorage
function saveData() {
    const gameData = JSON.stringify({
        coins: coins,
        clickPower: clickPower,
        upgrades: upgrades
    });
    
    Telegram.CloudStorage.setItem('gregoryCoinData', gameData, (error) => {
        if (error) {
            console.error('Ошибка сохранения:', error);
        }
    });
}

// Загрузка сохраненных данных
function loadData() {
    Telegram.CloudStorage.getItem('gregoryCoinData', (error, value) => {
        if (value) {
            try {
                const data = JSON.parse(value);
                coins = data.coins || 0;
                clickPower = data.clickPower || 1;
                upgrades = data.upgrades || 0;
                updateUI();
            } catch(e) {
                console.error('Ошибка загрузки:', e);
            }
        }
    });
}

// Назначение обработчиков событий
gregoryImg.addEventListener('click', handleClick);
document.getElementById('upgradeBtn').addEventListener('click', buyUpgrade);

// Загружаем сохраненные данные
loadData();

// Настройка главной кнопки Telegram (прячем)
Telegram.MainButton.hide();

// Отправляем событие готовности приложения
Telegram.ready();

// Сохраняем данные при закрытии приложения
window.addEventListener('beforeunload', () => {
    saveData();
});