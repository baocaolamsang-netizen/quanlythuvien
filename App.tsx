import React, { useState, useEffect } from 'react';
import { Book, Transaction, TransactionStatus } from './types';
import Dashboard from './components/Dashboard';
import BookManager from './components/BookManager';
import LoanManager from './components/LoanManager';
import Statistics from './components/Statistics';

// Mock Data
const MOCK_BOOKS: Book[] = [
  { id: '1', title: 'Nhà Giả Kim', author: 'Paulo Coelho', year: 1988, totalQuantity: 10, available: 8, category: 'Văn học', description: 'Một cuốn sách kinh điển về hành trình theo đuổi ước mơ.', coverUrl: 'https://picsum.photos/seed/1/200/300' },
  { id: '2', title: 'Đắc Nhân Tâm', author: 'Dale Carnegie', year: 1936, totalQuantity: 15, available: 12, category: 'Kỹ năng', description: 'Nghệ thuật thu phục lòng người.', coverUrl: 'https://picsum.photos/seed/2/200/300' },
  { id: '3', title: 'Code Dạo Ký Sự', author: 'Phạm Huy Hoàng', year: 2017, totalQuantity: 5, available: 1, category: 'Công nghệ', description: 'Góc nhìn hài hước về nghề lập trình viên.', coverUrl: 'https://picsum.photos/seed/3/200/300' },
  { id: '4', title: 'Lược Sử Loài Người', author: 'Yuval Noah Harari', year: 2011, totalQuantity: 7, available: 7, category: 'Khoa học', description: 'Câu chuyện về loài người từ thời tiền sử đến hiện đại.', coverUrl: 'https://picsum.photos/seed/4/200/300' },
  { id: '5', title: 'Harry Potter và Hòn Đá Phù Thủy', author: 'J.K. Rowling', year: 1997, totalQuantity: 8, available: 2, category: 'Thiếu nhi', description: 'Cuộc phiêu lưu của cậu bé phù thủy Harry Potter.', coverUrl: 'https://picsum.photos/seed/5/200/300' },
];

const MOCK_TRANSACTIONS: Transaction[] = [
    { id: 't1', bookId: '1', bookTitle: 'Nhà Giả Kim', borrowerName: 'Nguyễn Văn A', borrowerClass: '12A1', borrowDate: new Date(Date.now() - 86400000 * 10).toISOString(), dueDate: new Date(Date.now() - 86400000 * 3).toISOString(), status: TransactionStatus.BORROWED }, // Overdue
    { id: 't2', bookId: '3', bookTitle: 'Code Dạo Ký Sự', borrowerName: 'Trần Thị B', borrowerClass: '11B2', borrowDate: new Date(Date.now() - 86400000 * 2).toISOString(), dueDate: new Date(Date.now() + 86400000 * 5).toISOString(), status: TransactionStatus.BORROWED },
    { id: 't3', bookId: '5', bookTitle: 'Harry Potter', borrowerName: 'Lê Văn C', borrowerClass: '10C3', borrowDate: new Date(Date.now() - 86400000 * 20).toISOString(), dueDate: new Date(Date.now() - 86400000 * 13).toISOString(), returnDate: new Date(Date.now() - 86400000 * 14).toISOString(), status: TransactionStatus.RETURNED },
    { id: 't4', bookId: '1', bookTitle: 'Nhà Giả Kim', borrowerName: 'Phạm Văn D', borrowerClass: '12A1', borrowDate: new Date(Date.now() - 86400000 * 5).toISOString(), dueDate: new Date(Date.now() + 86400000 * 2).toISOString(), status: TransactionStatus.BORROWED },
    { id: 't5', bookId: '2', bookTitle: 'Đắc Nhân Tâm', borrowerName: 'Hoàng Thị E', borrowerClass: '11B2', borrowDate: new Date().toISOString(), dueDate: new Date(Date.now() + 86400000 * 7).toISOString(), status: TransactionStatus.BORROWED },
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'books' | 'loans' | 'stats'>('dashboard');
  const [books, setBooks] = useState<Book[]>(MOCK_BOOKS);
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);

  // Handlers
  const handleAddBook = (book: Book) => {
    setBooks(prev => [...prev, book]);
  };

  const handleDeleteBook = (id: string) => {
    setBooks(prev => prev.filter(b => b.id !== id));
  };

  const handleBorrow = (bookId: string, borrower: string, borrowerClass: string, days: number) => {
    const bookIndex = books.findIndex(b => b.id === bookId);
    if (bookIndex > -1 && books[bookIndex].available > 0) {
        const book = books[bookIndex];
        const newTx: Transaction = {
            id: Date.now().toString(),
            bookId,
            bookTitle: book.title,
            borrowerName: borrower,
            borrowerClass: borrowerClass || 'Khác',
            borrowDate: new Date().toISOString(),
            dueDate: new Date(Date.now() + 86400000 * days).toISOString(),
            status: TransactionStatus.BORROWED
        };
        
        // Update Book availability
        const updatedBooks = [...books];
        updatedBooks[bookIndex] = { ...book, available: book.available - 1 };
        
        setBooks(updatedBooks);
        setTransactions(prev => [newTx, ...prev]);
        alert('Mượn sách thành công!');
    } else {
        alert('Sách này hiện đã hết!');
    }
  };

  const handleReturn = (txId: string) => {
    const txIndex = transactions.findIndex(t => t.id === txId);
    if (txIndex > -1 && transactions[txIndex].status === TransactionStatus.BORROWED) {
        const tx = transactions[txIndex];
        
        // Update transaction
        const updatedTxs = [...transactions];
        updatedTxs[txIndex] = { ...tx, status: TransactionStatus.RETURNED, returnDate: new Date().toISOString() };
        
        // Update book availability
        const bookIndex = books.findIndex(b => b.id === tx.bookId);
        if (bookIndex > -1) {
            const updatedBooks = [...books];
            updatedBooks[bookIndex] = { ...updatedBooks[bookIndex], available: updatedBooks[bookIndex].available + 1 };
            setBooks(updatedBooks);
        }

        setTransactions(updatedTxs);
        alert('Trả sách thành công!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold">L</div>
          <span className="text-xl font-bold text-slate-800 tracking-tight">LibroManager</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Tổng Quan
          </button>
          <button 
            onClick={() => setActiveTab('books')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'books' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
            Quản Lý Sách
          </button>
          <button 
            onClick={() => setActiveTab('loans')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'loans' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Mượn / Trả
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${activeTab === 'stats' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            Thống Kê
          </button>
        </nav>
        <div className="p-4 mt-auto">
             <div className="bg-slate-100 rounded-xl p-4">
                <p className="text-xs text-slate-500 mb-2 font-medium">Phiên bản 1.1.0</p>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-brand-500 rounded-full"></div>
                </div>
             </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-6 md:p-10 transition-all">
        <header className="flex justify-between items-center mb-8 md:hidden">
             <span className="text-xl font-bold text-slate-800">LibroManager</span>
             <button className="text-slate-500 hover:text-slate-800">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
             </button>
        </header>

        {activeTab === 'dashboard' && <Dashboard books={books} transactions={transactions} />}
        {activeTab === 'books' && <BookManager books={books} onAddBook={handleAddBook} onDeleteBook={handleDeleteBook} />}
        {activeTab === 'loans' && <LoanManager books={books} transactions={transactions} onBorrow={handleBorrow} onReturn={handleReturn} />}
        {activeTab === 'stats' && <Statistics transactions={transactions} />}
      </main>
    </div>
  );
};

export default App;