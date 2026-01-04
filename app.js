class Library {
    constructor() {
      this.books = JSON.parse(localStorage.getItem('books')) || [];
      this.issuedBooks = JSON.parse(localStorage.getItem('issuedBooks')) || [];
      this.init();
    }
  
    init() {
      this.loadTheme();           // Load saved theme first
      this.renderBooks();
      this.renderIssuedBooks();
      this.populateBookSelect();
      this.bindEvents();
    }
  
    bindEvents() {
      document.getElementById('addBookForm').addEventListener('submit', (e) => {
        e.preventDefault();
        this.addBook();
      });
  
      document.getElementById('issueBookForm').addEventListener('submit', (e) => {
        e.preventDefault();
        this.issueBook();
      });
  
      // Dark Mode Toggle
      document.getElementById('themeToggle').addEventListener('click', () => {
        this.toggleTheme();
      });
    }
  
    // === DARK MODE SYSTEM ===
    loadTheme() {
      const savedTheme = localStorage.getItem('theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const theme = savedTheme || (prefersDark ? 'dark' : 'light');
  
      document.documentElement.setAttribute('data-theme', theme);
      this.updateThemeIcon(theme);
    }
  
    toggleTheme() {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      this.updateThemeIcon(newTheme);
    }
  
    updateThemeIcon(theme) {
      const icon = document.querySelector('#themeToggle i');
      if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
      }
    }
  
    saveToStorage() {
      localStorage.setItem('books', JSON.stringify(this.books));
      localStorage.setItem('issuedBooks', JSON.stringify(this.issuedBooks));
    }
  
    addBook() {
      const title = document.getElementById('title').value.trim();
      const author = document.getElementById('author').value.trim();
      const isbn = document.getElementById('isbn').value.trim();
  
      if (!title || !author || !isbn) return;
  
      const book = {
        id: Date.now(),
        title,
        author,
        isbn,
        available: true
      };
  
      this.books.push(book);
      this.saveToStorage();
      this.renderBooks();
      this.populateBookSelect();
      this.clearAddForm();
    }
  
    deleteBook(id) {
      if (!confirm('Are you sure you want to delete this book?')) return;
      this.books = this.books.filter(book => book.id !== id);
      this.saveToStorage();
      this.renderBooks();
      this.populateBookSelect();
    }
  
    issueBook() {
      const memberName = document.getElementById('memberName').value.trim();
      const bookId = parseInt(document.getElementById('bookSelect').value);
  
      if (!memberName || !bookId) return;
  
      const book = this.books.find(b => b.id === bookId);
      if (!book || !book.available) {
        alert('This book is not available!');
        return;
      }
  
      book.available = false;
      const issued = {
        bookId: book.id,
        bookTitle: book.title,
        memberName,
        issueDate: new Date().toLocaleDateString()
      };
  
      this.issuedBooks.push(issued);
      this.saveToStorage();
      this.renderBooks();
      this.renderIssuedBooks();
      this.populateBookSelect();
      document.getElementById('issueBookForm').reset();
    }
  
    returnBook(bookId) {
      const book = this.books.find(b => b.id === bookId);
      if (book) book.available = true;
  
      this.issuedBooks = this.issuedBooks.filter(ib => ib.bookId !== bookId);
      this.saveToStorage();
      this.renderBooks();
      this.renderIssuedBooks();
      this.populateBookSelect();
    }
  
    renderBooks() {
      const list = document.getElementById('booksList');
      list.innerHTML = '';
  
      if (this.books.length === 0) {
        list.innerHTML = '<li style="text-align:center; color:#888; padding:15px;">No books in library.</li>';
        return;
      }
  
      this.books.forEach(book => {
        const li = document.createElement('li');
        li.innerHTML = `
          <span>
            <strong>${book.title}</strong> by ${book.author} 
            <small style="color:#777;">(ISBN: ${book.isbn})</small><br>
            <span class="status ${book.available ? 'available' : 'issued'}">
              ${book.available ? 'Available' : 'Issued'}
            </span>
          </span>
          <button onclick="library.deleteBook(${book.id})">
            <i class="fas fa-trash"></i> Delete
          </button>
        `;
        list.appendChild(li);
      });
    }
  
    renderIssuedBooks() {
      const list = document.getElementById('issuedList');
      list.innerHTML = '';
  
      if (this.issuedBooks.length === 0) {
        list.innerHTML = '<li style="text-align:center; color:#888; padding:15px;">No books issued.</li>';
        return;
      }
  
      this.issuedBooks.forEach(issued => {
        const li = document.createElement('li');
        li.innerHTML = `
          <span>
            <strong>${issued.bookTitle}</strong> → <em>${issued.memberName}</em><br>
            <small>Issued on: ${issued.issueDate}</small>
          </span>
          <button class="return-btn" onclick="library.returnBook(${issued.bookId})">
            <i class="fas fa-undo"></i> Return
          </button>
        `;
        list.appendChild(li);
      });
    }
  
    populateBookSelect() {
      const select = document.getElementById('bookSelect');
      select.innerHTML = '<option value="">Select a book...</option>';
  
      const available = this.books.filter(book => book.available);
      if (available.length === 0) {
        select.innerHTML += '<option disabled>No books available</option>';
      } else {
        available.forEach(book => {
          const option = document.createElement('option');
          option.value = book.id;
          option.textContent = `${book.title} by ${book.author}`;
          select.appendChild(option);
        });
      }
    }
  
    clearAddForm() {
      document.getElementById('addBookForm').reset();
    }
  }
  
  // === Initialize Library ===
  const library = new Library();