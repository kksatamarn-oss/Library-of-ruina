// --- CONFIGURATION ---
const DEMO_MODE = true;

// --- FAKE DATABASE (for Demo Mode) ---
const fakeDB = {
    users: [ { id: 'user1', email: 'test@email.com', password: '1234', name: 'Test User' } ],
    books: [
        { id: 'book1', title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', isbn: '978-0618640157', available: true },
        { id: 'book2', title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '978-0141439518', available: true },
        { id: 'book3', title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0061120084', available: true },
        { id: 'book4', title: '1984', author: 'George Orwell', isbn: '978-0451524935', available: true },
        { id: 'book5', title: 'The Hitchhiker\'s Guide to the Galaxy', author: 'Douglas Adams', isbn: '978-0345391803', available: true },
        { id: 'book6', title: 'Dune', author: 'Frank Herbert', isbn: '978-0441013593', available: true },
        { id: 'book7', title: 'Fahrenheit 451', author: 'Ray Bradbury', isbn: '978-1451673319', available: true },
        { id: 'book8', title: 'Brave New World', author: 'Aldous Huxley', isbn: '978-0060850524', available: true },
        { id: 'book9', title: 'The Catcher in the Rye', author: 'J.D. Salinger', isbn: '978-0316769488', available: true },
    ],
    borrowHistory: []
};

// --- MAIN APPLICATION ---
document.addEventListener('DOMContentLoaded', () => {
    // Element References
    const sections = { auth: document.getElementById('auth-section'), dashboard: document.getElementById('dashboard-section'), search: document.getElementById('search-section'), profile: document.getElementById('profile-section') };
    const navLinks = { dashboard: document.getElementById('dashboard-link'), search: document.getElementById('search-nav-link'), profile: document.getElementById('profile-link'), login: document.getElementById('login-link'), register: document.getElementById('register-link'), logout: document.getElementById('logout-link') };
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const searchForm = document.getElementById('search-form');
    const loginView = document.getElementById('login-view');
    const registerView = document.getElementById('register-view');
    const searchResultsContainer = document.getElementById('search-results');
    const borrowHistoryContainer = document.getElementById('borrow-history');

    // --- NAVIGATION ---
    const showSection = (sectionName) => {
        Object.values(sections).forEach(section => section.classList.remove('active'));
        if (sections[sectionName]) sections[sectionName].classList.add('active');
    };
    const showAuthView = (viewName) => {
        loginView.style.display = viewName === 'login' ? 'block' : 'none';
        registerView.style.display = viewName === 'register' ? 'block' : 'none';
        showSection('auth');
    };
    navLinks.dashboard.addEventListener('click', (e) => { e.preventDefault(); showDashboard(); });
    navLinks.search.addEventListener('click', (e) => { e.preventDefault(); showSection('search'); });
    navLinks.profile.addEventListener('click', (e) => { e.preventDefault(); showProfile(); });
    navLinks.login.addEventListener('click', (e) => { e.preventDefault(); showAuthView('login'); });
    navLinks.register.addEventListener('click', (e) => { e.preventDefault(); showAuthView('register'); });
    navLinks.logout.addEventListener('click', (e) => { e.preventDefault(); handleLogout(); });
    document.getElementById('dashboard-search-card').addEventListener('click', () => showSection('search'));

    // --- UI & AUTH ---
    const updateUIForLoggedInUser = (isLoggedIn) => {
        navLinks.dashboard.style.display = isLoggedIn ? 'flex' : 'none';
        navLinks.search.style.display = isLoggedIn ? 'flex' : 'none';
        navLinks.profile.style.display = isLoggedIn ? 'flex' : 'none';
        navLinks.logout.style.display = isLoggedIn ? 'flex' : 'none';
        navLinks.login.style.display = isLoggedIn ? 'none' : 'flex';
        navLinks.register.style.display = isLoggedIn ? 'none' : 'flex';
    };
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const user = fakeDB.users.find(u => u.email === email && u.password === password);
        if (user) {
            localStorage.setItem('token', 'fake-jwt-token-for-demo');
            localStorage.setItem('userName', user.name);
            updateUIForLoggedInUser(true);
            showSection('search');
            displayBooks(fakeDB.books);
        } else {
            alert('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
        }
    });
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        if (!name || !email || !password) { alert('กรุณากรอกข้อมูลให้ครบทุกช่อง'); return; }
        if (fakeDB.users.find(u => u.email === email)) { alert('Email นี้มีผู้ใช้งานแล้ว'); return; }
        fakeDB.users.push({ id: `user${fakeDB.users.length + 1}`, name, email, password });
        alert('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบด้วยบัญชีใหม่ของคุณ');
        showAuthView('login');
    });
    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userName');
        updateUIForLoggedInUser(false);
        showAuthView('login');
    };

    // --- DASHBOARD ---
    const showDashboard = () => {
        showSection('dashboard');
        document.getElementById('dashboard-welcome').innerText = `Welcome back, ${localStorage.getItem('userName') || 'User'}!`;
        const borrowed = fakeDB.borrowHistory.filter(r => !r.returnDate);
        const overdue = borrowed.filter(r => !r.returnDate && new Date(r.dueDate) < new Date());
        document.getElementById('borrowed-count').innerText = borrowed.length;
        document.getElementById('overdue-count').innerText = overdue.length;
    };

    // --- SEARCH & BOOKS ---
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = document.getElementById('query').value.toLowerCase();
        const results = query ? fakeDB.books.filter(b => b.title.toLowerCase().includes(query)) : fakeDB.books;
        displayBooks(results);
    });
    const displayBooks = (books) => {
        searchResultsContainer.innerHTML = '';
        if (!books || books.length === 0) { searchResultsContainer.innerHTML = '<p>No books found.</p>'; return; }
        books.forEach(book => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `<h3>${book.title}</h3><p><strong>Author:</strong> ${book.author}</p><p><strong>ISBN:</strong> ${book.isbn}</p><p><strong>Status:</strong> <span class="status ${book.available ? 'available' : 'borrowed'}">${book.available ? 'Available' : 'Borrowed'}</span></p>${book.available ? `<button onclick="borrowBook('${book.id}')">Borrow <i class="fas fa-book-medical"></i></button>` : ''}`;
            searchResultsContainer.appendChild(card);
        });
    };
    window.borrowBook = (bookId) => {
        const book = fakeDB.books.find(b => b.id === bookId);
        if (book && book.available) {
            book.available = false;
            const newRecord = { id: `borrow-${book.id}-${Date.now()}`, userId: 'user1', bookId: book.id, bookTitle: book.title, borrowDate: new Date(), dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), returnDate: null };
            fakeDB.borrowHistory.push(newRecord);
            alert(`ยืมหนังสือ "${book.title}" สำเร็จ!`);
            const query = document.getElementById('query').value.toLowerCase();
            const results = query ? fakeDB.books.filter(b => b.title.toLowerCase().includes(query)) : fakeDB.books;
            displayBooks(results);
        } else {
            alert('ไม่สามารถยืมหนังสือเล่มนี้ได้');
        }
    };

    // --- PROFILE & HISTORY ---
    const showProfile = () => {
        showSection('profile');
        displayBorrowHistory(fakeDB.borrowHistory);
    };
    const displayBorrowHistory = (history) => {
        borrowHistoryContainer.innerHTML = '';
        if (!history || history.length === 0) { borrowHistoryContainer.innerHTML = '<p>You have no borrowing history.</p>'; return; }
        const sortedHistory = [...history].sort((a, b) => (a.returnDate === null ? -1 : 1) - (b.returnDate === null ? -1 : 1) || b.borrowDate - a.borrowDate);
        sortedHistory.forEach(record => {
            const card = document.createElement('div');
            card.className = 'card';
            const returnDate = record.returnDate ? new Date(record.returnDate).toLocaleDateString() : null;
            card.innerHTML = `<h3>${record.bookTitle}</h3><p><strong>Borrowed:</strong> ${new Date(record.borrowDate).toLocaleDateString()}</p><p><strong>Due Date:</strong> ${new Date(record.dueDate).toLocaleDateString()}</p>${!returnDate ? `<button onclick="returnBook('${record.id}')">Return <i class="fas fa-undo-alt"></i></button>` : `<p><strong>Returned:</strong> ${returnDate}</p>`}`;
            borrowHistoryContainer.appendChild(card);
        });
    };

    // --- RE-WRITTEN AND FIXED returnBook function ---
    window.returnBook = (borrowId) => {
        // Step 1: Find the specific, single record to return using its unique ID.
        const recordToReturn = fakeDB.borrowHistory.find(record => record.id === borrowId);

        // Step 2: Make sure we found a record and it hasn't been returned already.
        if (recordToReturn && !recordToReturn.returnDate) {
            
            // Step 3: Find the specific, single book that matches the record.
            const bookToUpdate = fakeDB.books.find(book => book.id === recordToReturn.bookId);

            // Step 4: ONLY if we found the book, update its status.
            if (bookToUpdate) {
                bookToUpdate.available = true;
            }

            // Step 5: Update the return date on ONLY the specific record we found.
            recordToReturn.returnDate = new Date();
            
            alert(`คืนหนังสือ "${recordToReturn.bookTitle}" สำเร็จ!`);

            // Step 6: Refresh the profile page to show the single change.
            showProfile();

        } else {
            // This will run if the book was already returned or the ID is wrong.
            alert('ไม่สามารถคืนหนังสือรายการนี้ได้ หรืออาจจะถูกคืนไปแล้ว');
        }
    };

    // --- INITIAL LOAD ---
    const init = () => {
        const isLoggedIn = localStorage.getItem('token');
        if (isLoggedIn) {
            updateUIForLoggedInUser(true);
            showSection('search');
            displayBooks(fakeDB.books);
        } else {
            updateUIForLoggedInUser(false);
            showAuthView('login');
        }
    };

    init();
});