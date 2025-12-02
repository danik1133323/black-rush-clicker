class BlackRushClicker {
    constructor() {
        this.state = {
            username: '',
            money: 0,
            clickPower: 1,
            autoClicker: 0,
            multiplier: 1,
            ownedCars: ['mercedes-v-class'],
            equippedCar: 'mercedes-v-class',
            upgrades: {
                'click-power': { level: 1, cost: 50 },
                'auto-click': { level: 0, cost: 200 },
                'click-multiplier': { level: 1, cost: 500 }
            },
            cars: [
                {
                    id: 'mercedes-v-class',
                    name: 'Mercedes-Benz V-Класс W447',
                    baseValue: 1,
                    cost: 0,
                    owned: true
                },
                {
                    id: 'skoda-octavia',
                    name: 'Skoda Octavia III (A7)',
                    baseValue: 2,
                    cost: 500,
                    owned: false
                },
                {
                    id: 'mercedes-g-class',
                    name: 'Mercedes-Benz G-Класс AMG Brabus 800',
                    baseValue: 10,
                    cost: 5000,
                    owned: false
                },
                {
                    id: 'toyota-camry',
                    name: 'Toyota Camry XV70',
                    baseValue: 5,
                    cost: 2000,
                    owned: false
                },
                {
                    id: 'bmw-m5',
                    name: 'BMW M5 F90',
                    baseValue: 8,
                    cost: 3500,
                    owned: false
                },
                {
                    id: 'audi-rs6',
                    name: 'Audi RS6 Avant',
                    baseValue: 12,
                    cost: 7000,
                    owned: false
                }
            ]
        };
        
        this.init();
    }

    init() {
        this.loadGame();
        this.setupEventListeners();
        this.render();
        this.startAutoClicker();
    }

    setupEventListeners() {
        // Авторизация
        document.getElementById('login-btn').addEventListener('click', () => this.login());
        
        // Выход
        document.getElementById('logout-btn').addEventListener('click', () => this.logout());
        
        // Клик по машине
        document.getElementById('main-car').addEventListener('click', (e) => this.handleClick(e));
        
        // Улучшения
        document.querySelectorAll('.upgrade').forEach(upgrade => {
            upgrade.addEventListener('click', (e) => this.buyUpgrade(e.currentTarget.dataset.id));
        });
        
        // Казино
        document.querySelectorAll('.bet-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.setBet(parseInt(e.currentTarget.dataset.bet)));
        });
        
        document.getElementById('play-lottery').addEventListener('click', () => this.playLottery());
        
        // Навигация
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchScreen(e.currentTarget.dataset.screen));
        });
        
        // Сохранение при закрытии
        window.addEventListener('beforeunload', () => this.saveGame());
    }

    login() {
        const username = document.getElementById('username').value.trim();
        if (!username) {
            this.showNotification('Введите имя игрока!', 'warning');
            return;
        }
        
        this.state.username = username;
        document.getElementById('player-name').textContent = username;
        
        document.getElementById('auth-screen').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');
        
        this.showNotification(`Добро пожаловать, ${username}!`, 'success');
        this.saveGame();
    }

    logout() {
        this.saveGame();
        document.getElementById('auth-screen').classList.add('active');
        document.getElementById('game-screen').classList.remove('active');
        this.showNotification('Прогресс сохранен!', 'success');
    }

    handleClick(event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        this.addMoney(this.state.clickPower * this.state.multiplier);
        this.createClickEffect(x, y, `+${this.state.clickPower * this.state.multiplier}`);
    }

    createClickEffect(x, y, text) {
        const effect = document.getElementById('click-effect');
        effect.textContent = text;
        effect.style.left = `${x}px`;
        effect.style.top = `${y}px`;
        
        effect.style.animation = 'none';
        void effect.offsetWidth;
        effect.style.animation = 'clickAnimation 1s forwards';
    }

    addMoney(amount) {
        this.state.money += amount;
        this.updateMoneyDisplay();
        this.saveGame();
    }

    updateMoneyDisplay() {
        document.getElementById('money').textContent = this.formatNumber(this.state.money);
    }

    buyUpgrade(upgradeId) {
        const upgrade = this.state.upgrades[upgradeId];
        
        if (this.state.money < upgrade.cost) {
            this.showNotification('Недостаточно денег!', 'warning');
            return;
        }
        
        this.state.money -= upgrade.cost;
        
        switch(upgradeId) {
            case 'click-power':
                this.state.clickPower += 1;
                upgrade.cost = Math.floor(upgrade.cost * 1.5);
                this.showNotification('Сила тапа увеличена!', 'success');
                break;
                
            case 'auto-click':
                this.state.autoClicker += 1;
                upgrade.cost = Math.floor(upgrade.cost * 2);
                this.showNotification('Автокликер куплен!', 'success');
                break;
                
            case 'click-multiplier':
                this.state.multiplier *= 2;
                upgrade.cost = Math.floor(upgrade.cost * 3);
                this.showNotification('Множитель улучшен!', 'success');
                break;
        }
        
        upgrade.level += 1;
        this.updateMoneyDisplay();
        this.renderUpgrades();
        this.saveGame();
    }

    buyCar(carId) {
        const car = this.state.cars.find(c => c.id === carId);
        
        if (!car || car.owned) return;
        
        if (this.state.money < car.cost) {
            this.showNotification('Недостаточно денег!', 'warning');
            return;
        }
        
        this.state.money -= car.cost;
        car.owned = true;
        this.state.ownedCars.push(carId);
        
        this.showNotification(`Поздравляем! ${car.name} теперь в вашем гараже!`, 'success');
        this.updateMoneyDisplay();
        this.renderGarage();
        this.saveGame();
    }

    equipCar(carId) {
        const car = this.state.cars.find(c => c.id === carId);
        if (!car || !car.owned) return;
        
        this.state.equippedCar = carId;
        this.updateCurrentCar();
        this.showNotification(`Вы пересели на ${car.name}!`, 'success');
        this.saveGame();
    }

    updateCurrentCar() {
        const car = this.state.cars.find(c => c.id === this.state.equippedCar);
        if (car) {
            document.getElementById('current-car-name').textContent = car.name;
            document.getElementById('car-value').textContent = 
                `+${car.baseValue * this.state.clickPower * this.state.multiplier} за клик`;
        }
    }

    setBet(amount) {
        this.currentBet = amount;
        document.querySelectorAll('.bet-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.bet) === amount);
        });
    }

    playLottery() {
        if (!this.currentBet) {
            this.showNotification('Выберите ставку!', 'warning');
            return;
        }
        
        if (this.state.money < this.currentBet) {
            this.showNotification('Недостаточно денег!', 'warning');
            return;
        }
        
        this.state.money -= this.currentBet;
        
        // Шанс выигрыша 40%
        const win = Math.random() < 0.4;
        
        const resultElement = document.getElementById('casino-result');
        
        if (win) {
            const winAmount = Math.floor(this.currentBet * 1.5); // Выигрыш в 1.5 раза больше
            this.state.money += winAmount;
            resultElement.innerHTML = `
                <div class="win-result">
                    <i class="fas fa-trophy"></i>
                    <h3>Поздравляем!</h3>
                    <p>Вы выиграли ${this.formatNumber(winAmount)} монет!</p>
                </div>
            `;
            this.showNotification(`Выигрыш ${winAmount} монет!`, 'success');
        } else {
            resultElement.innerHTML = `
                <div class="lose-result">
                    <i class="fas fa-times-circle"></i>
                    <h3>Увы!</h3>
                    <p>Попробуйте еще раз!</p>
                </div>
            `;
            this.showNotification('В следующий раз повезет!', 'warning');
        }
        
        this.updateMoneyDisplay();
        this.saveGame();
        
        // Очистка результата через 3 секунды
        setTimeout(() => {
            resultElement.innerHTML = '';
        }, 3000);
    }

    startAutoClicker() {
        setInterval(() => {
            if (this.state.autoClicker > 0) {
                const autoIncome = this.state.autoClicker * this.state.clickPower * this.state.multiplier;
                this.addMoney(autoIncome);
            }
        }, 5000); // Каждые 5 секунд
    }

    switchScreen(screenName) {
        // Обновляем активную кнопку навигации
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.screen === screenName);
        });
        
        // Прокрутка к выбранному разделу
        document.querySelector(`.${screenName}-section`).scrollIntoView({
            behavior: 'smooth'
        });
    }

    render() {
        this.updateMoneyDisplay();
        this.updateCurrentCar();
        this.renderUpgrades();
        this.renderGarage();
    }

    renderUpgrades() {
        const upgradesGrid = document.querySelector('.upgrades-grid');
        upgradesGrid.innerHTML = '';
        
        Object.entries(this.state.upgrades).forEach(([id, data]) => {
            const upgradeDiv = document.createElement('div');
            upgradeDiv.className = 'upgrade';
            upgradeDiv.dataset.id = id;
            
            let description = '';
            switch(id) {
                case 'click-power':
                    description = `Уровень: ${data.level}`;
                    break;
                case 'auto-click':
                    description = `Кол-во: ${data.level}`;
                    break;
                case 'click-multiplier':
                    description = `Множитель: x${this.state.multiplier}`;
                    break;
            }
            
            upgradeDiv.innerHTML = `
                <i class="fas fa-${id === 'click-power' ? 'hand-point-up' : 
                                 id === 'auto-click' ? 'robot' : 'bolt'}"></i>
                <h4>${this.getUpgradeName(id)}</h4>
                <p>${description}</p>
                <span class="cost">${this.formatNumber(data.cost)}</span>
            `;
            
            upgradesGrid.appendChild(upgradeDiv);
        });
        
        // Перепривязываем события
        document.querySelectorAll('.upgrade').forEach(upgrade => {
            upgrade.addEventListener('click', (e) => 
                this.buyUpgrade(e.currentTarget.dataset.id));
        });
    }

    renderGarage() {
        const carsGrid = document.getElementById('cars-grid');
        carsGrid.innerHTML = '';
        
        this.state.cars.forEach(car => {
            const carDiv = document.createElement('div');
            carDiv.className = `car-item ${car.owned ? 'owned' : ''} 
                              ${this.state.equippedCar === car.id ? 'equipped' : ''}`;
            carDiv.dataset.id = car.id;
            
            carDiv.innerHTML = `
                <i class="fas fa-car"></i>
                <h4>${car.name}</h4>
                <p>Доход: +${car.baseValue}/клик</p>
                ${car.owned ? 
                    (this.state.equippedCar === car.id ? 
                        '<p class="equipped-text">Выбрана</p>' : 
                        '<button class="equip-btn">Выбрать</button>') : 
                    `<span class="cost">${this.formatNumber(car.cost)}</span>`
                }
            `;
            
            carsGrid.appendChild(carDiv);
            
            // Добавляем обработчики событий
            if (car.owned) {
                if (this.state.equippedCar !== car.id) {
                    const equipBtn = carDiv.querySelector('.equip-btn');
                    equipBtn.addEventListener('click', () => this.equipCar(car.id));
                }
            } else {
                carDiv.addEventListener('click', () => this.buyCar(car.id));
            }
        });
    }

    getUpgradeName(id) {
        const names = {
            'click-power': 'Сила тапа',
            'auto-click': 'Автокликер',
            'click-multiplier': 'Множитель'
        };
        return names[id] || id;
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        }
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.background = type === 'success' ? '#2ecc71' : 
                                       type === 'warning' ? '#f39c12' : '#3498db';
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    saveGame() {
        const gameData = {
            ...this.state,
            username: this.state.username
        };
        localStorage.setItem('blackRushGame', JSON.stringify(gameData));
    }

    loadGame() {
        const saved = localStorage.getItem('blackRushGame');
        if (saved) {
            const savedState = JSON.parse(saved);
            this.state = { ...this.state, ...savedState };
            
            // Если был авторизован пользователь, показываем игровой экран
            if (this.state.username) {
                document.getElementById('username').value = this.state.username;
                document.getElementById('player-name').textContent = this.state.username;
                document.getElementById('auth-screen').classList.remove('active');
                document.getElementById('game-screen').classList.add('active');
            }
        }
    }
}

// Запуск игры при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.game = new BlackRushClicker();
});