// ========== USUARIOS AUTORIZADOS ==========
const USERS = [
    { username: "drop", password: "4551", expiresAt: new Date("2027-01-08"), disabledSubjects: ["Tu código de Netflix","Completa tu solicitud de cambio de contraseña","Completa tu solicitud de restablecimiento de contraseña"] },
    { username: "reynaldo", password: "0000", expiresAt: new Date("2027-03-27"), disabledSubjects: [] },
    { username: "usuario448", password: "spiderman10", expiresAt: new Date("2027-08-13") },
    { username: "vstore", password: "6616", expiresAt: new Date("2026-12-03") },
    { username: "prueba", password: "0000", expiresAt: new Date("2026-11-28"), disabledSubjects: ["amazon.com: Sign-in attempt","amazon.co.uk: Sign-in attempt","Asistencia con la contraseña de Amazon","amazon.com: Tentativa de login","amazon.com: Intento de inicio de sesión","Este código vence en 15 minutos","Código de verificación","Netflix: Tu código de inicio de sesión","Urgente: Tu código de un solo uso de HBO Max","Your one-time passcode for Disney+","Din engangskode til Disney+","Il tuo codice d'accesso temporaneo per Disney+","Tu clave de un solo uso para Disney+","Tu código de acceso único para Disney+","Tu código de Netflix","Importante: Cómo actualizar tu Hogar con Netflix","Importante: Cómo cambiar tu Hogar con Netflix","Tu código de acceso temporal de Netflix","Completa tu solicitud de cambio de contraseña","Completa tu solicitud de restablecimiento de contraseña"] }
];

const MAX_ATTEMPTS = 300000;
const BLOCK_HOURS = 24;

// ========== LOGIN ==========
document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();

    const username = document.getElementById("loginUser").value.trim();
    const password = document.getElementById("loginPass").value.trim();
    const message = document.getElementById("loginMessage");
    const user = USERS.find(u => u.username === username);
    const storageKey = `login_${username}`;
    const loginData = JSON.parse(localStorage.getItem(storageKey)) || {
        attempts: 0,
        blockedUntil: null
    };

    const now = new Date();

    // Si está bloqueado
    if (loginData.blockedUntil && now < new Date(loginData.blockedUntil)) {
        message.textContent = "Has escrito datos incorrectos muchas veces. Vuelve a intentarlo en 24 horas.";
        return;
    }

    // Validar usuario
    if (!user || user.password !== password) {
        loginData.attempts += 1;
        if (loginData.attempts >= MAX_ATTEMPTS) {
            loginData.blockedUntil = new Date(now.getTime() + BLOCK_HOURS * 60 * 60 * 1000).toISOString();
            message.textContent = "Has escrito datos incorrectos muchas veces. Vuelve a intentarlo en 24 horas.";
        } else {
            message.textContent = "Datos incorrectos. Por favor vuelve a intentarlo.";
        }
        localStorage.setItem(storageKey, JSON.stringify(loginData));
        return;
    }

    // Validar expiración
    if (now > new Date(user.expiresAt)) {
        message.textContent = "Tu usuario ha vencido, contacta al desarrollador web para renovar tu servicio.";
        return;
    }

    // Acceso autorizado
    localStorage.removeItem(storageKey);
    document.getElementById("loginContainer").style.display = "none";
    document.querySelector(".container").style.display = "block";
});

// ========== TU LÓGICA ORIGINAL (MODIFICADA) ==========
document.getElementById("emailForm").addEventListener("submit", async function(event) {
    event.preventDefault();
    
    const email = document.getElementById("email").value;

    const loadingMessage = document.createElement("div");
    loadingMessage.textContent = "Espere unos segundos por favor. Consulta en proceso.";
    loadingMessage.style.position = "fixed";
    loadingMessage.style.top = "50%";
    loadingMessage.style.left = "50%";
    loadingMessage.style.transform = "translate(-50%, -50%)";
    loadingMessage.style.padding = "10px 20px";
    loadingMessage.style.backgroundColor = "#000000";
    loadingMessage.style.border = "1px solid #ccc";
    loadingMessage.style.borderRadius = "5px";
    loadingMessage.style.fontSize = "16px";
    loadingMessage.style.zIndex = "1000";
    loadingMessage.style.display = "block";

    document.body.appendChild(loadingMessage);

    try {
        const response = await fetch("/api/getLastEmail", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
        });

        const data = await response.json();
        loadingMessage.style.display = "none";

        if (data.alert) {
            document.getElementById("messageBody").innerHTML = data.body;
            document.getElementById("messageModal").style.display = 'block';
        } 
        // Si encontramos un enlace de Netflix
        else if (data.link) {
            window.location.href = data.link;
        } 
        // Si no se encuentra nada
        else {
            alert(data.error || data.message || "No se encontró resultado para tu cuenta, vuelve a intentarlo nuevamente.");
        }
    } catch (error) {
        loadingMessage.style.display = "none";
        alert("Ocurrió un error al procesar la solicitud. Por favor, inténtalo de nuevo.");
    }
});

document.getElementById("closeModal").addEventListener("click", function () {
    document.getElementById("messageModal").style.display = 'none';
});
