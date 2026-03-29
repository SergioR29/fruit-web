const API_URL = 'http://localhost:3000/api';
let token = localStorage.getItem('token');
let currentUser = localStorage.getItem('username');

// UI Elements
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const addFruitForm = document.getElementById('add-fruit-form');
const fruitList = document.getElementById('fruit-list');
const userDisplay = document.getElementById('user-display');

// Check auth on load
if (token) {
    showDashboard();
}

function showTab(tab) {
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(b => b.classList.remove('active'));

    if (tab === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        btns[0].classList.add('active');
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        btns[1].classList.add('active');
    }
}

// Register
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;

    try {
        const res = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        if (res.ok) {
            alert('¡Registro exitoso! Inicia sesión.');
            showTab('login');
        } else {
            const data = await res.json();
            alert(data.error);
        }
    } catch (err) {
        alert('Error conectando al servidor');
    }
});

// Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (res.ok) {
            token = data.token;
            currentUser = data.username;
            localStorage.setItem('token', token);
            localStorage.setItem('username', currentUser);
            showDashboard();
        } else {
            alert(data.error);
        }
    } catch (err) {
        alert('Error conectando al servidor');
    }
});

// Logout
document.getElementById('logout-btn').addEventListener('click', () => {
    token = null;
    currentUser = null;
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    authSection.classList.remove('hidden');
    dashboardSection.classList.add('hidden');
});

function showDashboard() {
    authSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
    userDisplay.textContent = currentUser;
    loadFruits();
}

// Load Fruits
async function loadFruits() {
    try {
        const res = await fetch(`${API_URL}/fruits`, {
            headers: { 'Authorization': token }
        });
        if (res.status === 403 || res.status === 401) {
            // Token expired or invalid
            document.getElementById('logout-btn').click();
            return;
        }
        const fruits = await res.json();
        renderFruits(fruits);
    } catch (err) {
        console.error(err);
    }
}

function renderFruits(fruits) {
    fruitList.innerHTML = '';
    fruits.forEach(fruit => {
        const card = document.createElement('div');
        card.className = 'fruit-card';
        card.style.borderColor = fruit.color;
        card.innerHTML = `
            <button class="delete-btn" onclick="deleteFruit(${fruit.id})">×</button>
            <div style="font-size: 3rem;">${fruit.emoji}</div>
            <h3 style="color: ${fruit.color}">${fruit.name}</h3>
        `;
        fruitList.appendChild(card);
    });
}

// Add Fruit
addFruitForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('fruit-name').value;
    const emoji = document.getElementById('fruit-emoji').value;
    const color = document.getElementById('fruit-color').value;

    try {
        const res = await fetch(`${API_URL}/fruits`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': token
            },
            body: JSON.stringify({ name, emoji, color })
        });

        if (res.ok) {
            loadFruits();
            addFruitForm.reset();
        }
    } catch (err) {
        alert('Error al añadir fruta');
    }
});

// Delete Fruit (Global scope for onclick)
window.deleteFruit = async (id) => {
    if (!confirm('¿Borrar esta fruta?')) return;
    try {
        await fetch(`${API_URL}/fruits/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': token }
        });
        loadFruits();
    } catch (err) {
        console.error(err);
    }
};
