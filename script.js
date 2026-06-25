// Объект-справочник. Ключи (en, fr, cn) содержат списки готовых слов.
const wordDatabase = {
    en: [
        {word: "Hello", trans: "Привет"},
        {word: "World", trans: "Мир"},
        {word: "Friend", trans: "Друг"},
        {word: "School", trans: "Школа"},
        {word: "Student", trans: "Студент"},
        {word:"morning",translation:"утро"},
    {word:"evening",translation:"вечер"},
    {word:"happy",translation:"счастливый"},
    {word:"sad",translation:"грустный"},
    {word:"big",translation:"большой"},
    {word:"small",translation:"маленький"},
    {word:"new",translation:"новый"},
    {word:"old",translation:"старый"},
    {word:"beautiful",translation:"красивый"},
    {word:"important",translation:"важный"},
    {word:"easy",translation:"лёгкий"},
    {word:"difficult",translation:"сложный"},
    {word:"question",translation:"вопрос"},
    {word:"answer",translation:"ответ"},
    {word:"language",translation:"язык"},
    {word:"travel",translation:"путешествовать"},
    {word:"learn",translation:"учить"},
    {word:"write",translation:"писать"},
    {word:"read",translation:"читать"},
    {word:"speak",translation:"говорить"}
    ],
    fr: [
        {word: "Bonjour", trans: "Привет"},
        {word: "Monde", trans: "Мир"},
        {word: "Ami", trans: "Друг"},
        {word: "École", trans: "Школа"},
        {word: "Étudiant", trans: "Студент"},
        {word:"lire",translation:"читать"},
        {word:"parler",translation:"говорить"},
        {word:"écouter",translation:"слушать"},
        {word:"ouvrir",translation:"открывать"},
        {word:"fermer",translation:"закрывать"},
        {word:"courir",translation:"бежать"},
        {word:"marcher",translation:"идти"},
        {word:"penser",translation:"думать"},
        {word:"comprendre",translation:"понимать"},
        {word:"amour",translation:"любовь"},
        {word:"musique",translation:"музыка"},
        {word:"film",translation:"фильм"},
        {word:"soleil",translation:"солнце"},
        {word:"pluie",translation:"дождь"},
        {word:"neige",translation:"снег"},
        {word:"voiture",translation:"машина"},
        {word:"train",translation:"поезд"},
        {word:"avion",translation:"самолёт"},
        {word:"ordinateur",translation:"компьютер"},
        {word:"téléphone",translation:"телефон"},
        {word:"maison",translation:"дом"},
        {word:"table",translation:"стол"},
        {word:"chaise",translation:"стул"}
    ],
    cn: [
        {word: "你好", trans: "Привет"},
        {word: "世界", trans: "Мир"},
        {word: "朋友", trans: "Друг"},
        {word: "学校", trans: "Школа"},
        {word: "学生", trans: "Студент"},
        {word:"工作",translation:"работа"},
        {word:"钱",translation:"деньги"},
        {word:"食物",translation:"еда"},
        {word:"水",translation:"вода"},
        {word:"时间",translation:"время"},
        {word:"天",translation:"день"},
        {word:"夜",translation:"ночь"},
        {word:"早上",translation:"утро"},
        {word:"晚上",translation:"вечер"},
        {word:"快乐",translation:"счастливый"},
        {word:"悲伤",translation:"грустный"},
        {word:"大",translation:"большой"},
        {word:"小",translation:"маленький"},
        {word:"新",translation:"новый"},
        {word:"老",translation:"старый"},
        {word:"美丽",translation:"красивый"},
        {word:"重要",translation:"важный"},
        {word:"容易",translation:"лёгкий"},
        {word:"困难",translation:"сложный"},
        {word:"问题",translation:"вопрос"},
        {word:"回答",translation:"ответ"}
    ]
};

// --- ФУНКЦИИ АВТОРИЗАЦИИ (index.html) ---

function toggleAuthMode(isReg) { 
    document.getElementById("loginBlock").classList.toggle("hidden", isReg);
    document.getElementById("regBlock").classList.toggle("hidden", !isReg);
}

function register() { // Функция регистрации нового пользователя
    const name = document.getElementById("regName").value;// 1. Считываем то, что пользователь ввел в поля
    const email = document.getElementById("regEmail").value;
    const pass = document.getElementById("regPass").value;

    if (!name || !email || !pass) {  // 2. Достаем список всех пользователей из памяти браузера (LocalStorage)
        // Если там пусто, создаем пустой массив []
        alert("Заполните все поля");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.find(u => u.email === email)) { // 3. Проверяем, нет ли уже пользователя с такой почтой
        alert("Этот email уже занят");
        return;
    }

    const newUser = {  // 4. Создаем объект "Новый пользователь"
        id: Date.now(), // Уникальный номер (время создания в мс)
        name: name,
        email: email,
        pass: pass,
        language: null, // Язык выберем на следующей странице
        cards: [],  // Список слов пока пуст
        learned: 0, // Счетчик выученных слов
        theme: "dark" // Тема по умолчанию
    };

    users.push(newUser); // 5. Сохраняем обратно в память браузера
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(newUser));  // Делаем его активным
    
    window.location.href = "language.html"; // Переходим к выбору языка
}

function login() {
    const email = document.getElementById("loginEmail").value;
    const pass = document.getElementById("loginPass").value;

    let users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(u => u.email === email && u.pass === pass);

    if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        window.location.href = user.language ? "app.html" : "language.html";
    } else {
        alert("Неверный логин или пароль");
    }
}

// --- ВЫБОР ЯЗЫКА (language.html) ---

function selectLanguage(lang) {
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (!currentUser) return;

    currentUser.language = lang;
    
    // Копируем слова из wordDatabase в личный список пользователя
    // Добавляем к каждому слову параметры для обучения (интервал, дата повтора)
    currentUser.cards = wordDatabase[lang].map(item => ({
        word: item.word,
        translation: item.trans || item.translation, 
        interval: 1, // Через сколько дней повторить (начинаем с 1)
        nextReview: Date.now(),  // Время следующего показа (прямо сейчас)
        repetitions: 0
    }));

    const userIndex = users.findIndex(u => u.id === currentUser.id); // Сохраняем обновленные данные пользователя
    if (userIndex !== -1) users[userIndex] = currentUser;

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    window.location.replace("app.html"); // Заходим в приложение
}
// --- ГЛАВНОЕ ПРИЛОЖЕНИЕ (app.html) ---

let activeStudyCard = null;

function initApp() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    
    if (!currentUser) {
        window.location.href = "index.html";
        return;
    }

    if (currentUser.theme === "light") document.body.classList.add("light-theme");

    document.getElementById("displayName").textContent = currentUser.name;
    document.getElementById("displayLang").textContent = currentUser.language.toUpperCase();
    
    // ДОБАВЬ ЭТУ СТРОЧКУ: чтобы селектор в настройках показывал текущий язык
    if(document.getElementById("langSelector")) {
        document.getElementById("langSelector").value = currentUser.language;
    }
    
    renderLibrary();
    updateStats();
}

function renderLibrary() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const container = document.getElementById("cardsContainer");
    if (!container) return;
    
    container.innerHTML = "";
    currentUser.cards.forEach(card => {
        const cardEl = document.createElement("div");
        cardEl.className = "flip-card";
        cardEl.innerHTML = `
            <div class="flip-inner">
                <div class="flip-front">${card.word}</div>
                <div class="flip-back">${card.translation}</div>
            </div>`;
        cardEl.onclick = function() { this.classList.toggle("flipped"); };
        container.appendChild(cardEl);
    });
}

function showSection(sectionId) {
    document.querySelectorAll(".section").forEach(s => s.classList.add("hidden"));
    document.getElementById(sectionId).classList.remove("hidden");
    if (sectionId === "study") startStudy();
}

function startStudy() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const now = Date.now();
    const dueCards = currentUser.cards.filter(c => c.nextReview <= now);
    
    const flipBtn = document.getElementById("btnFlip");
    const rateControls = document.getElementById("rateControls");
    const studyCard = document.getElementById("studyCard");
    
    if (dueCards.length === 0) {
        document.getElementById("cardFront").textContent = "Все выучено!";
        document.getElementById("cardBack").textContent = "Ждем вас позже";
        flipBtn.classList.add("hidden");
        rateControls.classList.add("hidden");
        return;
    }
    
    activeStudyCard = dueCards[Math.floor(Math.random() * dueCards.length)];
    document.getElementById("cardFront").textContent = activeStudyCard.word;
    document.getElementById("cardBack").textContent = activeStudyCard.translation;
    
    studyCard.classList.remove("flipped");
    flipBtn.classList.remove("hidden");
    rateControls.classList.add("hidden");
}

function flipCard() {
    document.getElementById("studyCard").classList.add("flipped");
    document.getElementById("btnFlip").classList.add("hidden");
    document.getElementById("rateControls").classList.remove("hidden");
}
// Функция оценивает, как хорошо ты знаешь слово
function rateWord(known) {
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let users = JSON.parse(localStorage.getItem("users")) || [];
    
   // Находим карточку, которую сейчас учим
    const cardInUser = currentUser.cards.find(c => c.word === activeStudyCard.word);

    if (known) {  // Если помнишь — увеличиваем интервал в 2 раза
        cardInUser.interval *= 2;
        currentUser.learned++; // Повышаем прогресс
    } else {
        cardInUser.interval = 1;// Если забыл — сбрасываем интервал на 1 день
    }
     // Высчитываем дату следующего показа (текущее время + интервал в днях)
    // 86400000 — это количество миллисекунд в сутках
    cardInUser.nextReview = Date.now() + (cardInUser.interval * 86400000);
    
    // Сохранение
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    users[userIndex] = currentUser;
    
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    // Сохраняем прогресс и обновляем экран
    updateStats();
    startStudy(); // Показываем следующее слово
}

function updateStats() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const total = currentUser.cards.length;
    const due = currentUser.cards.filter(c => c.nextReview <= Date.now()).length;
    const progress = total > 0 ? Math.min(Math.round((currentUser.learned / (total * 5)) * 100), 100) : 0;
    
    if(document.getElementById("miniProgress")) document.getElementById("miniProgress").style.width = progress + "%";
    if(document.getElementById("statTotal")) document.getElementById("statTotal").textContent = total;
    if(document.getElementById("statDue")) document.getElementById("statDue").textContent = due;
    if(document.getElementById("mainProgress")) document.getElementById("mainProgress").style.width = progress + "%";
}

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}

// --- ФУНКЦИИ МОДАЛЬНОГО ОКНА ---

function openModal() {
    document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
    document.getElementById("modal").classList.add("hidden");
    // Очищаем поля при закрытии
    document.getElementById("inputWord").value = "";
    document.getElementById("inputTrans").value = "";
}

// --- ИСПРАВЛЕННАЯ ФУНКЦИЯ ДОБАВЛЕНИЯ КАРТОЧКИ ---

function addNewCard() {
    // 1. Находим инпуты по ID, которые указаны в вашем app.html
    const wordInput = document.getElementById("inputWord");
    const transInput = document.getElementById("inputTrans");

    // 2. Берем значения
    const word = wordInput.value.trim();
    const translation = transInput.value.trim();

    // 3. Проверка: не пустые ли они
    if (!word || !translation) {
        alert("Заполните оба поля!");
        return;
    }

    // 4. Получаем данные пользователя
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (!currentUser) return;

    // 5. Создаем новую карточку
    const newCard = {
        word: word,
        translation: translation,
        interval: 1,
        nextReview: Date.now(),
        repetitions: 0
    };

    // 6. Добавляем карточку в массив текущего пользователя
    if (!currentUser.cards) currentUser.cards = [];
    currentUser.cards.push(newCard);

    // 7. Синхронизируем с общим списком пользователей (чтобы данные не пропали после перезагрузки)
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
    }

    // 8. Сохраняем обновленные данные в LocalStorage
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    localStorage.setItem("users", JSON.stringify(users));

    // 9. Обновляем интерфейс
    renderLibrary(); // Перерисовываем список слов
    updateStats();   // Обновляем счетчики
    closeModal();    // Закрываем окно

    alert("Слово успешно добавлено!");
}
function changeLanguage() {
    const langSelector = document.getElementById("langSelector");
    const newLang = langSelector.value;

    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (!currentUser) return;

    // 1. Обновляем язык в профиле
    currentUser.language = newLang;

    // 2. Спрашиваем: нужно ли заменить текущие слова на стандартные для нового языка?
    if (confirm("Сменить набор слов на стандартный для выбранного языка? (Текущие слова будут удалены)")) {
        currentUser.cards = wordDatabase[newLang].map(item => ({
            word: item.word,
            translation: item.trans || item.translation, 
            interval: 1, 
            nextReview: Date.now(), 
            repetitions: 0
        }));
        currentUser.learned = 0; // Сбрасываем прогресс
    }

    // 3. Сохраняем данные
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
        users[userIndex] = currentUser;
    }

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));

    // 4. Обновляем интерфейс
    document.getElementById("displayLang").textContent = newLang.toUpperCase();
    renderLibrary();
    updateStats();

    alert("Настройки языка сохранены!");
}
function toggleTheme() {
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let users = JSON.parse(localStorage.getItem("users")) || [];

    document.body.classList.toggle("light-theme");
    
    // Сохраняем выбор темы
    const isLight = document.body.classList.contains("light-theme");
    currentUser.theme = isLight ? "light" : "dark";

    const userIndex = users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) users[userIndex] = currentUser;

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
}
function updateProfile() {
    // 1. Находим все поля ввода из раздела настроек
    const newEmailInput = document.getElementById("newEmail");
    const newPassInput = document.getElementById("newPass");
    const currentPassInput = document.getElementById("currentPass");

    const newEmail = newEmailInput.value.trim();
    const newPass = newPassInput.value.trim();
    const currentPass = currentPassInput.value;

    // 2. Получаем текущего пользователя и общий список из LocalStorage
    let currentUser = JSON.parse(localStorage.getItem("currentUser"));
    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (!currentUser) return;

    // 3. ОБЯЗАТЕЛЬНАЯ ПРОВЕРКА: подтверждение текущим паролем
    if (!currentPass) {
        alert("Для сохранения изменений введите ваш текущий пароль!");
        return;
    }

    if (currentPass !== currentUser.pass) {
        alert("Текущий пароль введен неверно!");
        return;
    }

    // 4. Логика обновления данных
    let changed = false;

    // Если введена новая почта и она отличается от старой
    if (newEmail && newEmail !== currentUser.email) {
        // Проверяем, не занята ли эта почта кем-то другим
        const emailExists = users.some(u => u.email === newEmail && u.id !== currentUser.id);
        if (emailExists) {
            alert("Этот email уже занят другим пользователем!");
            return;
        }
        currentUser.email = newEmail;
        changed = true;
    }

    // Если введен новый пароль
    if (newPass) {
        if (newPass.length < 4) {
            alert("Новый пароль слишком короткий!");
            return;
        }
        currentUser.pass = newPass;
        changed = true;
    }

    // 5. Если изменения были — сохраняем
    if (changed) {
        // Обновляем в общем списке пользователей
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = currentUser;
        }

        // Сохраняем всё в LocalStorage
        localStorage.setItem("users", JSON.stringify(users));
        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        // Очищаем поля ввода
        newEmailInput.value = "";
        newPassInput.value = "";
        currentPassInput.value = "";

        alert("Данные успешно обновлены!");
    } else {
        alert("Вы не ввели новые данные для изменения.");
    }
}