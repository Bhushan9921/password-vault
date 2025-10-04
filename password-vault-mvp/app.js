// SecureVault Password Manager Application

class SecureVault {
    constructor() {
        this.currentUser = null;
        this.masterKey = null;
        this.vaultItems = [];
        this.currentPage = 'auth';
        this.clipboardTimeouts = new Map();
        
        // Demo data
        this.demoVaultItems = [
            {
                id: "1",
                title: "GitHub Account",
                username: "john.doe@email.com",
                password: "Kj9#mP2$vL8@qR5!",
                url: "https://github.com",
                notes: "Personal development account",
                createdAt: "2024-10-01T10:00:00Z",
                updatedAt: "2024-10-01T10:00:00Z"
            },
            {
                id: "2", 
                title: "AWS Console",
                username: "admin",
                password: "N3w$tr0ng!P@ssw0rd",
                url: "https://aws.amazon.com",
                notes: "Production environment access",
                createdAt: "2024-09-28T15:30:00Z",
                updatedAt: "2024-10-02T09:15:00Z"
            },
            {
                id: "3",
                title: "Company Email",
                username: "john.doe@company.com",
                password: "Qw3rty!@#456",
                url: "https://outlook.office.com",
                notes: "Work email account with 2FA enabled",
                createdAt: "2024-09-25T08:00:00Z", 
                updatedAt: "2024-09-30T14:20:00Z"
            }
        ];
        
        this.passwordSettings = {
            length: 16,
            includeUppercase: true,
            includeLowercase: true,
            includeNumbers: true,
            includeSymbols: true,
            excludeSimilar: false
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.checkSession();
    }
    
    bindEvents() {
        // Auth events
        document.getElementById('loginTab').addEventListener('click', () => this.switchAuthTab('login'));
        document.getElementById('signupTab').addEventListener('click', () => this.switchAuthTab('signup'));
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());
        
        // Navigation events
        document.getElementById('navGenerator').addEventListener('click', () => this.showPage('generator'));
        document.getElementById('navVault').addEventListener('click', () => this.showPage('vault'));
        document.getElementById('quickGenerate').addEventListener('click', () => this.quickGenerate());
        
        // Generator events
        document.getElementById('lengthSlider').addEventListener('input', (e) => this.updateLength(e));
        document.getElementById('generateBtn').addEventListener('click', () => this.generatePassword());
        document.getElementById('copyPasswordBtn').addEventListener('click', () => this.copyToClipboard('generatedPassword'));
        document.getElementById('saveToVaultBtn').addEventListener('click', () => this.saveGeneratedToVault());
        
        // Generator checkboxes
        const checkboxes = ['includeUppercase', 'includeLowercase', 'includeNumbers', 'includeSymbols', 'excludeSimilar'];
        checkboxes.forEach(id => {
            document.getElementById(id).addEventListener('change', () => this.updatePasswordSettings());
        });
        
        // Vault events
        document.getElementById('searchInput').addEventListener('input', (e) => this.searchVault(e.target.value));
        document.getElementById('addItemBtn').addEventListener('click', () => this.showAddItemModal());
        
        // Modal events
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelModal').addEventListener('click', () => this.closeModal());
        document.getElementById('itemForm').addEventListener('submit', (e) => this.saveVaultItem(e));
        document.getElementById('togglePassword').addEventListener('click', () => this.togglePasswordVisibility());
        document.getElementById('generateForItem').addEventListener('click', () => this.generatePasswordForItem());
        
        // Click outside modal to close
        document.getElementById('itemModal').addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) {
                this.closeModal();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'g') {
                e.preventDefault();
                if (this.currentPage === 'generator') {
                    this.generatePassword();
                } else {
                    this.showPage('generator');
                }
            }
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }
    
    // Authentication Methods
    switchAuthTab(tab) {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.add('hidden'));
        
        if (tab === 'login') {
            document.getElementById('loginTab').classList.add('active');
            document.getElementById('loginForm').classList.remove('hidden');
        } else {
            document.getElementById('signupTab').classList.add('active');
            document.getElementById('signupForm').classList.remove('hidden');
        }
    }
    
    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        try {
            // Simulate authentication
            if (email === 'demo@example.com' && password === 'password123') {
                await this.login(email, password);
                this.showToast('Login successful!', 'success');
            } else {
                // For demo purposes, allow any valid email/password combo
                if (email && password.length >= 8) {
                    await this.login(email, password);
                    this.showToast('Login successful!', 'success');
                } else {
                    throw new Error('Invalid credentials');
                }
            }
        } catch (error) {
            this.showToast('Login failed: ' + error.message, 'error');
        }
    }
    
    async handleSignup(e) {
        e.preventDefault();
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirm = document.getElementById('confirmPassword').value;
        
        if (password !== confirm) {
            this.showToast('Passwords do not match', 'error');
            return;
        }
        
        try {
            await this.signup(email, password);
            this.showToast('Account created successfully!', 'success');
        } catch (error) {
            this.showToast('Signup failed: ' + error.message, 'error');
        }
    }
    
    async login(email, password) {
        this.currentUser = { email };
        this.masterKey = await this.deriveMasterKey(password, email);
        
        // Load demo data for demo account
        if (email === 'demo@example.com') {
            this.vaultItems = [...this.demoVaultItems];
        } else {
            this.vaultItems = this.loadVaultData(email);
        }
        
        this.showAuthenticatedUI();
        this.showPage('generator');
    }
    
    async signup(email, password) {
        this.currentUser = { email };
        this.masterKey = await this.deriveMasterKey(password, email);
        this.vaultItems = [];
        
        this.showAuthenticatedUI();
        this.showPage('generator');
    }
    
    logout() {
        this.currentUser = null;
        this.masterKey = null;
        this.vaultItems = [];
        this.clearAllClipboardTimeouts();
        
        document.getElementById('header').style.display = 'none';
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.getElementById('authPage').classList.add('active');
        this.currentPage = 'auth';
        
        // Reset forms
        document.getElementById('loginForm').reset();
        document.getElementById('signupForm').reset();
        
        this.showToast('Logged out successfully', 'info');
    }
    
    showAuthenticatedUI() {
        document.getElementById('header').style.display = 'block';
        document.getElementById('userEmail').textContent = this.currentUser.email;
        document.getElementById('authPage').classList.remove('active');
    }
    
    checkSession() {
        // In a real app, this would check for stored session tokens
        // For demo, we'll start with auth page
        this.showPage('auth');
    }
    
    // Navigation Methods
    showPage(pageName) {
        document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        
        if (pageName === 'auth') {
            document.getElementById('authPage').classList.add('active');
            this.currentPage = 'auth';
            return;
        }
        
        if (!this.currentUser) {
            this.showPage('auth');
            return;
        }
        
        this.currentPage = pageName;
        
        switch(pageName) {
            case 'generator':
                document.getElementById('generatorPage').classList.add('active');
                document.getElementById('navGenerator').classList.add('active');
                break;
            case 'vault':
                document.getElementById('vaultPage').classList.add('active');
                document.getElementById('navVault').classList.add('active');
                this.renderVaultItems();
                break;
        }
    }
    
    // Password Generator Methods
    updateLength(e) {
        this.passwordSettings.length = parseInt(e.target.value);
        document.getElementById('lengthValue').textContent = e.target.value;
    }
    
    updatePasswordSettings() {
        this.passwordSettings.includeUppercase = document.getElementById('includeUppercase').checked;
        this.passwordSettings.includeLowercase = document.getElementById('includeLowercase').checked;
        this.passwordSettings.includeNumbers = document.getElementById('includeNumbers').checked;
        this.passwordSettings.includeSymbols = document.getElementById('includeSymbols').checked;
        this.passwordSettings.excludeSimilar = document.getElementById('excludeSimilar').checked;
    }
    
    generatePassword() {
        this.updatePasswordSettings();
        
        let charset = '';
        const similarChars = '0O1lI|`';
        
        if (this.passwordSettings.includeUppercase) {
            charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        }
        if (this.passwordSettings.includeLowercase) {
            charset += 'abcdefghijklmnopqrstuvwxyz';
        }
        if (this.passwordSettings.includeNumbers) {
            charset += '0123456789';
        }
        if (this.passwordSettings.includeSymbols) {
            charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
        }
        
        if (this.passwordSettings.excludeSimilar) {
            charset = charset.split('').filter(char => !similarChars.includes(char)).join('');
        }
        
        if (!charset) {
            this.showToast('Please select at least one character type', 'error');
            return;
        }
        
        const password = this.generateSecurePassword(charset, this.passwordSettings.length);
        document.getElementById('generatedPassword').value = password;
        document.getElementById('saveToVaultBtn').disabled = false;
        
        this.updatePasswordStrength(password);
        this.showToast('Password generated!', 'success');
    }
    
    generateSecurePassword(charset, length) {
        const array = new Uint32Array(length);
        crypto.getRandomValues(array);
        
        let password = '';
        for (let i = 0; i < length; i++) {
            password += charset[array[i] % charset.length];
        }
        
        return password;
    }
    
    updatePasswordStrength(password) {
        const strength = this.calculatePasswordStrength(password);
        const fill = document.getElementById('strengthFill');
        const text = document.getElementById('strengthText');
        
        fill.className = 'strength-fill';
        
        if (strength < 30) {
            fill.classList.add('weak');
            text.textContent = 'Weak password';
        } else if (strength < 60) {
            fill.classList.add('fair');
            text.textContent = 'Fair password';
        } else if (strength < 80) {
            fill.classList.add('good');
            text.textContent = 'Good password';
        } else {
            fill.classList.add('strong');
            text.textContent = 'Strong password';
        }
    }
    
    calculatePasswordStrength(password) {
        let score = 0;
        
        // Length bonus
        score += Math.min(password.length * 2, 25);
        
        // Character variety
        if (/[a-z]/.test(password)) score += 5;
        if (/[A-Z]/.test(password)) score += 5;
        if (/[0-9]/.test(password)) score += 5;
        if (/[^A-Za-z0-9]/.test(password)) score += 10;
        
        // Length penalties/bonuses
        if (password.length >= 12) score += 10;
        if (password.length >= 16) score += 10;
        if (password.length < 8) score -= 10;
        
        // Repetition penalty
        const repeats = password.match(/(.)\1{2,}/g);
        if (repeats) score -= repeats.length * 10;
        
        return Math.max(0, Math.min(100, score));
    }
    
    quickGenerate() {
        if (this.currentPage !== 'generator') {
            this.showPage('generator');
            setTimeout(() => this.generatePassword(), 100);
        } else {
            this.generatePassword();
        }
    }
    
    saveGeneratedToVault() {
        const password = document.getElementById('generatedPassword').value;
        if (!password) return;
        
        this.showAddItemModal();
        document.getElementById('itemPassword').value = password;
        document.getElementById('itemTitle').focus();
    }
    
    generatePasswordForItem() {
        this.updatePasswordSettings();
        
        let charset = '';
        if (this.passwordSettings.includeUppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        if (this.passwordSettings.includeLowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
        if (this.passwordSettings.includeNumbers) charset += '0123456789';
        if (this.passwordSettings.includeSymbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
        
        if (this.passwordSettings.excludeSimilar) {
            const similarChars = '0O1lI|`';
            charset = charset.split('').filter(char => !similarChars.includes(char)).join('');
        }
        
        if (!charset) {
            this.showToast('Please configure password settings first', 'error');
            return;
        }
        
        const password = this.generateSecurePassword(charset, this.passwordSettings.length);
        document.getElementById('itemPassword').value = password;
    }
    
    // Clipboard Methods
    async copyToClipboard(elementId, fieldName = null) {
        const element = document.getElementById(elementId);
        const text = element.value;
        
        if (!text) return;
        
        try {
            await navigator.clipboard.writeText(text);
            
            // Visual feedback
            const btn = event.target;
            const originalText = btn.textContent;
            btn.textContent = '✓ Copied';
            btn.classList.add('copied');
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.classList.remove('copied');
            }, 2000);
            
            // Auto-clear clipboard
            this.scheduleClipboardClear(text);
            
            const label = fieldName ? fieldName : 'Password';
            this.showToast(`${label} copied! Will clear in 15s`, 'success');
            
        } catch (err) {
            this.showToast('Failed to copy to clipboard', 'error');
        }
    }
    
    scheduleClipboardClear(text) {
        // Clear any existing timeout for this text
        this.clearClipboardTimeout(text);
        
        // Set new timeout
        const timeoutId = setTimeout(async () => {
            try {
                const currentClipboard = await navigator.clipboard.readText();
                if (currentClipboard === text) {
                    await navigator.clipboard.writeText('');
                    this.showToast('Clipboard cleared for security', 'info');
                }
            } catch (err) {
                // Clipboard access denied or other error
            }
            this.clipboardTimeouts.delete(text);
        }, 15000);
        
        this.clipboardTimeouts.set(text, timeoutId);
    }
    
    clearClipboardTimeout(text) {
        if (this.clipboardTimeouts.has(text)) {
            clearTimeout(this.clipboardTimeouts.get(text));
            this.clipboardTimeouts.delete(text);
        }
    }
    
    clearAllClipboardTimeouts() {
        this.clipboardTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
        this.clipboardTimeouts.clear();
    }
    
    // Vault Methods
    renderVaultItems(items = null) {
        const container = document.getElementById('vaultItems');
        const itemsToRender = items || this.vaultItems;
        
        if (itemsToRender.length === 0) {
            container.innerHTML = '<div class="no-items">No vault items found. Add your first password!</div>';
            return;
        }
        
        container.innerHTML = itemsToRender.map(item => this.createVaultItemHTML(item)).join('');
        
        // Bind events to new elements
        this.bindVaultItemEvents();
    }
    
    createVaultItemHTML(item) {
        const domain = item.url ? new URL(item.url).hostname : '';
        const maskedPassword = '•'.repeat(Math.min(item.password.length, 12));
        
        return `
            <div class="vault-item" data-id="${item.id}">
                <div class="vault-item-header">
                    <h3 class="vault-item-title">${this.escapeHtml(item.title)}</h3>
                    <div class="vault-item-actions">
                        <button class="btn btn--sm btn--secondary edit-item" data-id="${item.id}">Edit</button>
                        <button class="btn btn--sm btn--outline delete-item" data-id="${item.id}">Delete</button>
                    </div>
                </div>
                
                <div class="vault-item-field">
                    <span class="field-label">Username</span>
                    <div class="field-value">
                        <span>${this.escapeHtml(item.username || 'Not set')}</span>
                        ${item.username ? `<button class="btn btn--sm btn--secondary copy-field-btn" onclick="app.copyVaultField('${item.id}', 'username')">Copy</button>` : ''}
                    </div>
                </div>
                
                <div class="vault-item-field">
                    <span class="field-label">Password</span>
                    <div class="field-value">
                        <span class="password" id="password-${item.id}">${maskedPassword}</span>
                        <button class="btn btn--sm btn--secondary" onclick="app.toggleVaultPassword('${item.id}')">👁️</button>
                        <button class="btn btn--sm btn--secondary copy-field-btn" onclick="app.copyVaultField('${item.id}', 'password')">Copy</button>
                    </div>
                </div>
                
                ${item.url ? `
                <div class="vault-item-field">
                    <span class="field-label">URL</span>
                    <div class="field-value url">
                        <a href="${item.url}" target="_blank">${domain}</a>
                        <button class="btn btn--sm btn--secondary copy-field-btn" onclick="app.copyVaultField('${item.id}', 'url')">Copy</button>
                    </div>
                </div>
                ` : ''}
                
                ${item.notes ? `
                <div class="vault-item-field">
                    <span class="field-label">Notes</span>
                    <div class="field-value">
                        <span>${this.escapeHtml(item.notes)}</span>
                    </div>
                </div>
                ` : ''}
            </div>
        `;
    }
    
    bindVaultItemEvents() {
        document.querySelectorAll('.edit-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.editVaultItem(id);
            });
        });
        
        document.querySelectorAll('.delete-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.deleteVaultItem(id);
            });
        });
    }
    
    searchVault(query) {
        if (!query) {
            this.renderVaultItems();
            return;
        }
        
        const filtered = this.vaultItems.filter(item => 
            item.title.toLowerCase().includes(query.toLowerCase()) ||
            item.username.toLowerCase().includes(query.toLowerCase()) ||
            (item.url && item.url.toLowerCase().includes(query.toLowerCase())) ||
            (item.notes && item.notes.toLowerCase().includes(query.toLowerCase()))
        );
        
        this.renderVaultItems(filtered);
    }
    
    showAddItemModal() {
        document.getElementById('modalTitle').textContent = 'Add New Item';
        document.getElementById('itemForm').reset();
        document.getElementById('itemForm').removeAttribute('data-id');
        document.getElementById('itemModal').classList.remove('hidden');
        document.getElementById('itemTitle').focus();
    }
    
    editVaultItem(id) {
        const item = this.vaultItems.find(i => i.id === id);
        if (!item) return;
        
        document.getElementById('modalTitle').textContent = 'Edit Item';
        document.getElementById('itemTitle').value = item.title;
        document.getElementById('itemUsername').value = item.username || '';
        document.getElementById('itemPassword').value = item.password;
        document.getElementById('itemUrl').value = item.url || '';
        document.getElementById('itemNotes').value = item.notes || '';
        document.getElementById('itemForm').setAttribute('data-id', id);
        document.getElementById('itemModal').classList.remove('hidden');
        document.getElementById('itemTitle').focus();
    }
    
    async deleteVaultItem(id) {
        if (!confirm('Are you sure you want to delete this item?')) return;
        
        this.vaultItems = this.vaultItems.filter(item => item.id !== id);
        this.saveVaultData();
        this.renderVaultItems();
        this.showToast('Item deleted successfully', 'success');
    }
    
    async saveVaultItem(e) {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const id = e.target.getAttribute('data-id');
        
        const item = {
            id: id || this.generateId(),
            title: document.getElementById('itemTitle').value,
            username: document.getElementById('itemUsername').value,
            password: document.getElementById('itemPassword').value,
            url: document.getElementById('itemUrl').value,
            notes: document.getElementById('itemNotes').value,
            updatedAt: new Date().toISOString()
        };
        
        if (!item.title || !item.password) {
            this.showToast('Title and password are required', 'error');
            return;
        }
        
        if (id) {
            // Update existing item
            const index = this.vaultItems.findIndex(i => i.id === id);
            if (index >= 0) {
                item.createdAt = this.vaultItems[index].createdAt;
                this.vaultItems[index] = item;
            }
            this.showToast('Item updated successfully', 'success');
        } else {
            // Add new item
            item.createdAt = new Date().toISOString();
            this.vaultItems.push(item);
            this.showToast('Item added successfully', 'success');
        }
        
        this.saveVaultData();
        this.renderVaultItems();
        this.closeModal();
    }
    
    closeModal() {
        document.getElementById('itemModal').classList.add('hidden');
    }
    
    togglePasswordVisibility() {
        const input = document.getElementById('itemPassword');
        const btn = document.getElementById('togglePassword');
        
        if (input.type === 'password') {
            input.type = 'text';
            btn.textContent = '🙈';
        } else {
            input.type = 'password';
            btn.textContent = '👁️';
        }
    }
    
    toggleVaultPassword(id) {
        const element = document.getElementById(`password-${id}`);
        const item = this.vaultItems.find(i => i.id === id);
        if (!item) return;
        
        if (element.classList.contains('revealed')) {
            element.textContent = '•'.repeat(Math.min(item.password.length, 12));
            element.classList.remove('revealed');
        } else {
            element.textContent = item.password;
            element.classList.add('revealed');
        }
    }
    
    async copyVaultField(id, field) {
        const item = this.vaultItems.find(i => i.id === id);
        if (!item) return;
        
        const text = item[field];
        if (!text) return;
        
        try {
            await navigator.clipboard.writeText(text);
            
            if (field === 'password') {
                this.scheduleClipboardClear(text);
                this.showToast('Password copied! Will clear in 15s', 'success');
            } else {
                this.showToast(`${field.charAt(0).toUpperCase() + field.slice(1)} copied`, 'success');
            }
        } catch (err) {
            this.showToast('Failed to copy to clipboard', 'error');
        }
    }
    
    // Encryption Methods (Simulated)
    async deriveMasterKey(password, email) {
        // In a real app, this would use proper key derivation (PBKDF2, Argon2)
        const encoder = new TextEncoder();
        const data = encoder.encode(password + email);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        return new Uint8Array(hashBuffer);
    }
    
    async encryptData(data) {
        // Simulate encryption - in a real app, use proper encryption
        const encoder = new TextEncoder();
        const dataBytes = encoder.encode(JSON.stringify(data));
        
        // Simple XOR with master key for demo
        const encrypted = new Uint8Array(dataBytes.length);
        for (let i = 0; i < dataBytes.length; i++) {
            encrypted[i] = dataBytes[i] ^ this.masterKey[i % this.masterKey.length];
        }
        
        return btoa(String.fromCharCode(...encrypted));
    }
    
    async decryptData(encryptedData) {
        // Simulate decryption
        try {
            const encrypted = new Uint8Array(atob(encryptedData).split('').map(c => c.charCodeAt(0)));
            const decrypted = new Uint8Array(encrypted.length);
            
            for (let i = 0; i < encrypted.length; i++) {
                decrypted[i] = encrypted[i] ^ this.masterKey[i % this.masterKey.length];
            }
            
            const decoder = new TextDecoder();
            return JSON.parse(decoder.decode(decrypted));
        } catch (err) {
            throw new Error('Failed to decrypt data');
        }
    }
    
    // Storage Methods
    saveVaultData() {
        if (!this.currentUser) return;
        
        try {
            // For demo purposes, store in localStorage
            // In production, this would be sent to server as encrypted data
            const encryptedData = btoa(JSON.stringify(this.vaultItems)); // Simulate encryption
            localStorage.setItem(`vault_${this.currentUser.email}`, encryptedData);
        } catch (err) {
            this.showToast('Failed to save vault data', 'error');
        }
    }
    
    loadVaultData(email) {
        try {
            const encryptedData = localStorage.getItem(`vault_${email}`);
            if (!encryptedData) return [];
            
            // Simulate decryption
            return JSON.parse(atob(encryptedData));
        } catch (err) {
            return [];
        }
    }
    
    // Utility Methods
    generateId() {
        return Date.now().toString() + Math.random().toString(36).substr(2, 9);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type]}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close">&times;</button>
        `;
        
        container.appendChild(toast);
        
        // Show animation
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Close button
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.removeToast(toast);
        });
        
        // Auto remove
        setTimeout(() => this.removeToast(toast), 5000);
    }
    
    removeToast(toast) {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }
}

// Initialize application
const app = new SecureVault();

// Make some methods globally accessible for onclick handlers
window.app = app;