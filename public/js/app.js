

const app = {
    API_URL: '/notes', 
    
    
    notesListContainer: document.getElementById('notes-list'),
    formContainer: document.getElementById('form-container'),
    noteForm: document.getElementById('note-form'),
    formTitle: document.getElementById('form-title'),
    formSubmitBtn: document.getElementById('form-submit-btn'),
    messageContainer: document.getElementById('message'),
    searchInput: document.getElementById('search-input'),
    currentImageContainer: document.getElementById('current-image-container'),
    currentImageElement: document.getElementById('current-image'),

    imageMarkedForRemoval: false,
    
    theme: 'light',
    editingNoteId: null,
    
    authToken: null,
    authUser: null,

    init() { this.loadAuth(); this.loadTheme(); this.loadNotes(); },
    
    loadAuth() {
        try {
            let token = localStorage.getItem('authToken');
            const user = localStorage.getItem('authUser');
            if (token === 'null' || token === 'undefined') token = null;
            if (token) this.authToken = token;
            if (user) this.authUser = JSON.parse(user);
        } catch (e) {}
        this.updateAuthUI();
    },

    setAuth(token, user) {
        this.authToken = token;
        this.authUser = user || null;
        try {
            if (token) {
                localStorage.setItem('authToken', token);
            } else {
                localStorage.removeItem('authToken');
            }
            if (user) {
                localStorage.setItem('authUser', JSON.stringify(user));
            } else {
                localStorage.removeItem('authUser');
            }
        } catch (e) {}

        if (this.searchInput) this.searchInput.value = ''; 
        try { console.debug('setAuth -> tokenPresent=', !!this.authToken, 'user=', this.authUser); } catch (e) {}
        this.updateAuthUI();
        this.loadNotes();
    },

    clearAuth() {
        this.authToken = null;
        this.authUser = null;
        try { localStorage.removeItem('authToken'); localStorage.removeItem('authUser'); } catch (e) {}

        if (this.searchInput) this.searchInput.value = ''; 
        
        this.updateAuthUI();
        this.loadNotes();
        this.hideForm();
    },

    updateAuthUI() {
        try { console.debug('updateAuthUI -> authToken present=', !!this.authToken); } catch (e) {}
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        const logoutBtn = document.getElementById('logout-btn');
        const addBtn = document.getElementById('add-note-btn');
        const currentUserEl = document.getElementById('current-user');
        const authBanner = document.getElementById('auth-banner');
        
        const formSubmitBtn = document.getElementById('form-submit-btn');
        const authNote = document.getElementById('auth-note');
        const fab = document.getElementById('fab-add');

        if (this.authToken) {
            
            if (loginBtn) loginBtn.style.display = 'none';
            if (registerBtn) registerBtn.style.display = 'none';
            
            if (logoutBtn) logoutBtn.style.display = 'inline-flex';
            if (addBtn) addBtn.style.display = 'inline-flex';
            if (fab) fab.style.display = 'inline-flex';
            if (currentUserEl) { currentUserEl.style.display = 'inline'; currentUserEl.textContent = this.authUser && this.authUser.name ? this.authUser.name : ''; }
            
            if (authBanner) authBanner.style.display = 'none';
            if (formSubmitBtn) formSubmitBtn.disabled = false;
            if (authNote) authNote.style.display = 'none';

        } else {
            
            if (loginBtn) loginBtn.style.display = 'inline-flex';
            if (registerBtn) registerBtn.style.display = 'inline-flex';

            if (logoutBtn) logoutBtn.style.display = 'none';
            if (addBtn) addBtn.style.display = 'none';
            if (fab) fab.style.display = 'none';
            if (currentUserEl) currentUserEl.style.display = 'none';
            
            if (authBanner) authBanner.style.display = 'block'; 
            if (formSubmitBtn) formSubmitBtn.disabled = true;
            if (authNote) authNote.style.display = 'block';
        }
    },
    
    loadTheme() {
        try {
            const saved = localStorage.getItem('appTheme');
            if (saved) this.theme = saved;
        } catch (e) {}
        this.applyTheme();
    },

    toggleTheme() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        try { localStorage.setItem('appTheme', this.theme); } catch (e) {}
        this.applyTheme();
    },

    applyTheme() {
        if (this.theme === 'dark') {
            document.body.classList.add('theme-dark');
        } else {
            document.body.classList.remove('theme-dark');
        }
        const btn = document.getElementById('theme-toggle');
        if (btn) {
            btn.innerHTML = this.theme === 'dark' ? '<i class="bi bi-sun"></i>' : '<i class="bi bi-moon"></i>';
        }
    },

    showMessage(text, isError = true) {
        this.messageContainer.textContent = text;
        this.messageContainer.className = isError ? 'mt-4 alert alert-danger' : 'mt-4 alert alert-success';
        this.messageContainer.style.display = 'block';
        setTimeout(() => { this.messageContainer.style.display = 'none'; }, 5000);
    },

    showAuthModal(mode = 'login') {
        const modal = document.getElementById('auth-modal');
        if (!modal) return;
        const title = document.getElementById('auth-modal-title');
        const nameInput = document.getElementById('auth-name');
        const emailInput = document.getElementById('auth-email');
        const passInput = document.getElementById('auth-password');
        const err = document.getElementById('auth-error');

        if (err) err.style.display = 'none';
        if (emailInput) emailInput.value = '';
        if (passInput) passInput.value = '';
        if (nameInput) nameInput.value = '';

        if (mode === 'register') {
            if (title) title.textContent = 'Реєстрація';
            if (nameInput) nameInput.style.display = '';
        } else {
            if (title) title.textContent = 'Увійти';
            if (nameInput) nameInput.style.display = 'none';
        }

        modal.dataset.mode = mode;
        modal.style.display = 'flex';
    },

    hideAuthModal() {
        const modal = document.getElementById('auth-modal');
        if (!modal) return;
        modal.style.display = 'none';
    },

    async handleAuthSubmit() {
        const modal = document.getElementById('auth-modal');
        if (!modal) return;
        const mode = modal.dataset.mode || 'login';
        const email = document.getElementById('auth-email').value;
        const password = document.getElementById('auth-password').value;
        const name = document.getElementById('auth-name').value;
        const err = document.getElementById('auth-error');

        if (err) err.style.display = 'none';

        if (!email || !password) {
            if (err) { err.textContent = 'Будь ласка, введіть email та пароль.'; err.style.display = ''; }
            return;
        }

        try {
            const url = mode === 'register' ? '/auth/register' : '/auth/login';
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(mode === 'register' ? { email, password, name } : { email, password })
            });

            const data = await response.json();
            if (!response.ok) {
                if (err) { err.textContent = data.error && data.error.message ? data.error.message : 'Помилка аутентифікації.'; err.style.display = ''; }
                return;
            }

            const extractToken = (obj) => {
                if (!obj) return null;
                return (obj.data && (obj.data.token || obj.data.accessToken)) || obj.token || obj.accessToken || obj.access_token || null;
            };
            const extractUser = (obj) => {
                if (!obj) return null;
                return (obj.data && obj.data.user) || obj.user || obj.data || obj || null;
            };

            if (mode === 'login') {
                const token = extractToken(data);
                const userObj = extractUser(data);
                this.setAuth(token, userObj);
            } else {
                
                const loginRes = await fetch('/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const loginData = await loginRes.json();
                if (loginRes.ok) {
                    const token = extractToken(loginData);
                    const userObj = extractUser(loginData);
                    this.setAuth(token, userObj);
                } else {
                    
                    const token = extractToken(data);
                    const userObj = extractUser(data);
                    if (token) this.setAuth(token, userObj);
                }
            }

            this.hideAuthModal();
            this.showMessage('Успішно виконано.', false);
        } catch (error) {
            if (err) { err.textContent = error.message || 'Помилка мережі.'; err.style.display = ''; }
        }
    },

    
    showCreateForm() {
        this.editingNoteId = null;
        this.formTitle.textContent = 'Створити Нотатку';
        this.formSubmitBtn.textContent = 'Створити';
        this.noteForm.reset();
        document.getElementById('note-id').value = '';
        document.getElementById('note-image-input').required = false; 
        
        this.imageMarkedForRemoval = false;
        this.currentImageContainer.style.display = 'none';

        if (this.formSubmitBtn) this.formSubmitBtn.disabled = !this.authToken;
        const authNote = document.getElementById('auth-note');
        if (authNote) authNote.style.display = this.authToken ? 'none' : 'block';

        this.formContainer.style.display = 'block';
        this.notesListContainer.style.display = 'none';
    },

    hideForm() {
        this.formContainer.style.display = 'none';
        this.notesListContainer.style.display = 'flex';
        this.noteForm.reset();
        this.loadNotes(); 
    },

    async loadNotes() {
        this.notesListContainer.innerHTML = 'Завантаження...';
        const search = this.searchInput.value;
        const url = search ? `${this.API_URL}?searchString=${encodeURIComponent(search)}` : this.API_URL;
        
        const headers = {};
        if (this.authToken) headers['Authorization'] = 'Bearer ' + this.authToken;

        try {
            const response = await fetch(url, { headers });

            if (response.status === 401) {
                const authBanner = document.getElementById('auth-banner');
                if (authBanner) authBanner.style.display = 'block';
                this.notesListContainer.innerHTML = '';
                return;
            }

            const data = await response.json();

            if (data.status === 200) {
                this.renderNotes(data.data.items);
            } else {
                throw new Error(data.error && data.error.message ? data.error.message : 'Помилка завантаження нотаток.');
            }
        } catch (error) {
            this.showMessage(`Не вдалося завантажити нотатки: ${error.message}`);
            this.notesListContainer.innerHTML = '';
        }
    },

    renderNotes(notes) {
        this.notesListContainer.innerHTML = ''; 
        if (notes.length === 0) {
            this.notesListContainer.innerHTML = `<div class="col-12"><div class="alert alert-info">Нотаток не знайдено.</div></div>`;
            return;
        }

        notes.forEach(note => {
            const thumbnail = note.imagePath ? `<img src="${note.imagePath}" alt="${note.title}" class="note-image-preview">` : '';
          
            const canDelete = this.authToken ? `<button class="btn btn-sm btn-danger" onclick="event.stopPropagation(); app.deleteNote('${note._id}')">Видалити</button>` : '';
            const cardHtml = `
                <div class="col">
                    <div class="card note-card h-100 shadow-sm" data-id="${note._id}" onclick="app.showEditForm('${note._id}')">
                        <div class="card-body">
                            ${thumbnail}
                            <h5 class="card-title text-truncate">${note.title}</h5>
                            <p class="card-text text-muted">${note.content.substring(0, 100)}...</p>
                            <small class="text-secondary">Створено: ${new Date(note.createdAt).toLocaleDateString()}</small>
                        </div>
                        <div class="card-footer d-flex justify-content-end">
                            ${canDelete}
                        </div>
                    </div>
                </div>
            `;
            this.notesListContainer.insertAdjacentHTML('beforeend', cardHtml);
        });
        this.notesListContainer.style.display = 'flex';
    },

    async showEditForm(id) {
        try {
            const headers = {};
            if (this.authToken) headers['Authorization'] = 'Bearer ' + this.authToken;

            const response = await fetch(`${this.API_URL}/${id}`, { headers });

            if (response.status === 401) {
                this.showMessage('Будь ласка, увійдіть щоб переглянути нотатку.');
                return;
            }

            const data = await response.json();

            if (data.status === 200) {
                const note = data.data;
                this.editingNoteId = note._id;
                
                this.formTitle.textContent = `Редагувати: ${note.title}`;
                this.formSubmitBtn.textContent = 'Зберегти Зміни';
                
                document.getElementById('note-id').value = note._id;
                document.getElementById('note-title').value = note.title;
                document.getElementById('note-content').value = note.content;
                document.getElementById('note-image-input').required = false; 
                
                if (note.imagePath) {
                    this.currentImageElement.src = note.imagePath;
                    this.currentImageContainer.style.display = 'block';
                    this.imageMarkedForRemoval = false; 
                } else {
                    this.currentImageElement.src = '';
                    this.currentImageContainer.style.display = 'none';
                    this.imageMarkedForRemoval = false;
                }

                this.formContainer.style.display = 'block';
                this.notesListContainer.style.display = 'none';
            } else {
                throw new Error(data.error.message);
            }
        } catch (error) {
            this.showMessage(`Помилка завантаження нотатки: ${error.message}`);
        }
    },

    async handleFormSubmit() {
        const id = document.getElementById('note-id').value;
        const title = document.getElementById('note-title').value;
        const content = document.getElementById('note-content').value;
        const imageFile = document.getElementById('note-image-input').files[0];
        
        if (!title.trim() || !content.trim()) {
            this.showMessage('Будь ласка, введіть заголовок і текст нотатки.');
            return; 
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        
        if (imageFile) {
            formData.append('noteImage', imageFile); 
            this.imageMarkedForRemoval = false;
        }

        let url = this.API_URL;
        let method = 'POST';

        if (id) {
            url = `${this.API_URL}/${id}`;
            method = 'PUT';
            
            if (this.imageMarkedForRemoval && !imageFile) {
                 formData.append('imagePath', 'null'); 
            }
        }

        try {
            const headers = {};
            if (this.authToken) headers['Authorization'] = 'Bearer ' + this.authToken;

            const response = await fetch(url, {
                method: method,
                headers: headers,
                body: formData, 
            });

            const data = await response.json();
            
            if (response.ok) {
                this.showMessage(`Нотатку успішно ${method === 'POST' ? 'створено' : 'оновлено'}.`, false);
                this.hideForm();
            } else {
                const errorMessage = data.error && data.error.message ? data.error.message : `Помилка ${method} запиту.`;
                throw new Error(errorMessage);
            }

        } catch (error) {
            this.showMessage(`Помилка: ${error.message}`);
        }
    },
    
    removeImage() {
        if (!confirm('Видалити посилання на зображення з нотатки? Його буде видалено після збереження змін.')) {
            return;
        }
        
        this.currentImageElement.src = ''; 
        this.currentImageContainer.style.display = 'none';
        this.imageMarkedForRemoval = true;
        
        document.getElementById('note-image-input').value = null; 

        this.showMessage('Зображення позначено до видалення. Натисніть "Зберегти Зміни".', false);
    },
    
    async deleteNote(id) {
        if (!confirm('Ви впевнені, що хочете видалити цю нотатку?')) {
            return;
        }

        try {
            const headers = {};
            if (this.authToken) headers['Authorization'] = 'Bearer ' + this.authToken;

            const response = await fetch(`${this.API_URL}/${id}`, {
                method: 'DELETE',
                headers: headers
            });
            
            const data = await response.json();

            if (response.ok) {
                this.showMessage('Нотатку успішно видалено.', false);
                this.loadNotes();
            } else {
                throw new Error(data.error.message);
            }
        } catch (error) {
            this.showMessage(`Помилка видалення: ${error.message}`);
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', (e) => { e.preventDefault(); app.toggleTheme(); });

    const fab = document.getElementById('fab-add');
    if (fab) fab.addEventListener('click', (e) => { e.preventDefault(); app.showCreateForm(); });

    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    if (loginBtn) loginBtn.addEventListener('click', (e) => { e.preventDefault(); app.showAuthModal('login'); });
    if (registerBtn) registerBtn.addEventListener('click', (e) => { e.preventDefault(); app.showAuthModal('register'); });
    if (logoutBtn) logoutBtn.addEventListener('click', (e) => { e.preventDefault(); app.clearAuth(); app.showMessage('Ви вийшли.', false); });

    const authCancel = document.getElementById('auth-cancel');
    const authSubmit = document.getElementById('auth-submit');
    if (authCancel) authCancel.addEventListener('click', (e) => { e.preventDefault(); app.hideAuthModal(); });
    if (authSubmit) authSubmit.addEventListener('click', (e) => { e.preventDefault(); app.handleAuthSubmit(); });

   
    app.updateAuthUI(); 
});