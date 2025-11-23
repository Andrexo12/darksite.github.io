// ======================================================
// CONFIGURACIÓN Y REFERENCIAS
// ======================================================
const adminPanel = document.getElementById('admin-panel');
const chatBox = document.getElementById('chat-box');
const chatNotif = document.getElementById('chat-notification');
const closeChatBtn = document.getElementById('close-chat-btn');

// ======================================================
// 1. SISTEMA DE CHAT (Abrir/Cerrar/Notificar)
// ======================================================

function toggleChat() {
    if (chatBox.classList.contains('hidden')) {
        // ABRIR
        chatBox.classList.remove('hidden');
        chatNotif.classList.add('hidden');
        document.getElementById('notif-count').innerText = "0";
        chatNotif.classList.remove('alert');
        const msgsArea = document.getElementById('chat-messages');
        msgsArea.scrollTop = msgsArea.scrollHeight;
    } else {
        // CERRAR
        chatBox.classList.add('hidden');
        chatNotif.classList.remove('hidden');
    }
}

chatNotif.addEventListener('click', toggleChat);
closeChatBtn.addEventListener('click', toggleChat);

// ======================================================
// 2. PANEL DE DIRECTOR (ADMIN)
// ======================================================

document.getElementById('open-admin-btn').addEventListener('click', () => adminPanel.classList.remove('hidden'));
document.getElementById('close-admin').addEventListener('click', () => adminPanel.classList.add('hidden'));

// Actualización en vivo
window.liveUpdate = (id, val) => { if(document.getElementById(id)) document.getElementById(id).innerText = val; };
window.liveUpdateImage = (id, val) => { if(document.getElementById(id)) document.getElementById(id).src = val; };

// Selector de Color
document.getElementById('theme-color-picker').addEventListener('input', (e) => {
    document.documentElement.style.setProperty('--main-accent', e.target.value);
});

// ======================================================
// 3. SISTEMA DE MENSAJES (Susto/Stalker) + ARCHIVOS LOCALES
// ======================================================

document.getElementById('schedule-msg-btn').addEventListener('click', (e) => {
    const btn = e.target;
    
    // Obtener datos
    const sender = document.getElementById('msg-sender').value || "Desconocido";
    const avatar = document.getElementById('msg-avatar').value || "";
    const seconds = parseInt(document.getElementById('msg-timer').value) || 0;
    
    // VERIFICAR SI HAY ARCHIVO SUBIDO
    const fileInput = document.getElementById('msg-file-upload');
    const file = fileInput.files[0];
    
    let type = document.getElementById('msg-type-select').value;
    let content = document.getElementById('msg-content').value;

    // LÓGICA DE PRIORIDAD: Si hay archivo, ignoramos el texto y detectamos el tipo
    if (file) {
        content = URL.createObjectURL(file); // Magia: Convierte archivo a URL temporal
        if (file.type.startsWith('image/')) {
            type = 'image';
        } else if (file.type.startsWith('video/')) {
            type = 'video';
        }
    }

    // Feedback visual
    const originalText = btn.innerText;
    btn.innerText = `ESPERANDO (${seconds}s)...`;
    btn.disabled = true;

    setTimeout(() => {
        receiveMessage(sender, avatar, type, content);
        
        // Limpiar inputs (opcional) y restaurar botón
        btn.innerText = originalText;
        btn.disabled = false;
        // No limpiamos fileInput para permitir reenvíos, o puedes hacerlo:
        // fileInput.value = ''; 
    }, seconds * 1000);
});

function receiveMessage(name, avatarUrl, type, content) {
    const msgsArea = document.getElementById('chat-messages');
    
    // 1. Cabecera
    document.getElementById('chat-partner-name').innerText = name;
    const headerAv = document.getElementById('header-avatar-container');
    headerAv.innerHTML = "";
    
    if (avatarUrl) {
        const img = document.createElement('img');
        img.src = avatarUrl;
        img.style.width = "100%"; img.style.height = "100%"; img.style.objectFit = "cover";
        headerAv.appendChild(img);
    } else {
        headerAv.innerText = name.charAt(0).toUpperCase();
    }

    // 2. Contenido de la Burbuja
    let innerHTML = content || "...";
    if (type === 'image') {
        innerHTML = `<img src="${content}" alt="imagen enviada">`;
    } else if (type === 'video') {
        // Autoplay loop para que parezca vivo y se vea la "miniatura" en movimiento
        innerHTML = `<video src="${content}" autoplay loop muted playsinline></video>`;
    }

    // 3. Crear HTML
    const msgDiv = document.createElement('div');
    msgDiv.className = 'msg';
    
    const smallAvatar = document.createElement('img');
    smallAvatar.className = 'msg-avatar-small';
    smallAvatar.src = avatarUrl || `https://placehold.co/40x40/333/fff?text=${name.charAt(0)}`;
    
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = innerHTML;

    msgDiv.appendChild(smallAvatar);
    msgDiv.appendChild(bubble);

    // 4. Insertar y Scroll
    msgsArea.appendChild(msgDiv);
    msgsArea.scrollTop = msgsArea.scrollHeight;

    // 5. Notificación
    if (chatBox.classList.contains('hidden')) {
        const countSpan = document.getElementById('notif-count');
        let current = parseInt(countSpan.innerText);
        countSpan.innerText = current + 1;
        chatNotif.classList.remove('hidden');
        chatNotif.classList.add('alert');
    }
}

// ======================================================
// 4. VIDEO Y COMENTARIOS
// ======================================================

document.getElementById('upload-video').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const video = document.getElementById('main-video');
        video.src = URL.createObjectURL(file);
        document.getElementById('video-title').innerText = file.name;
    }
});

window.addComment = () => {
    const input = document.getElementById("comment-input");
    const text = input.value;
    if (!text) return;

    const list = document.getElementById("comments-list");
    const name = document.getElementById("sidebar-username").innerText;
    
    const div = document.createElement("div");
    div.className = "comment";
    div.innerHTML = `<span style="color:var(--main-accent)">${name}:</span> ${text}`;
    
    list.appendChild(div);
    input.value = "";
    
    const sect = document.querySelector(".comments-section");
    sect.scrollTop = sect.scrollHeight;
};