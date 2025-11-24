import React, { useState } from 'react';
import { Book } from '../types';
import { generateBookDescription } from '../services/geminiService';

interface BookManagerProps {
  books: Book[];
  onAddBook: (book: Book) => void;
  onDeleteBook: (id: string) => void;
}

const BookManager: React.FC<BookManagerProps> = ({ books, onAddBook, onDeleteBook }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  
  // Form State
  const [newBook, setNewBook] = useState<Partial<Book>>({
    title: '',
    author: '',
    year: new Date().getFullYear(),
    category: 'Văn học',
    totalQuantity: 1,
    description: '',
  });

  const handleGenerateDesc = async () => {
    if (!newBook.title || !newBook.author) return;
    setLoadingAI(true);
    const desc = await generateBookDescription(newBook.title, newBook.author);
    setNewBook(prev => ({ ...prev, description: desc }));
    setLoadingAI(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author) return;

    const book: Book = {
      id: Date.now().toString(),
      title: newBook.title,
      author: newBook.author,
      year: newBook.year || 2024,
      category: newBook.category || 'Khác',
      totalQuantity: newBook.totalQuantity || 1,
      available: newBook.totalQuantity || 1,
      coverUrl: `https://picsum.photos/seed/${Date.now()}/200/300`,
      description: newBook.description
    };

    onAddBook(book);
    setIsModalOpen(false);
    setNewBook({
      title: '', author: '', year: new Date().getFullYear(), category: 'Văn học', totalQuantity: 1, description: ''
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Quản Lý Đầu Sách</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
          Thêm Sách Mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {books.map((book) => (
          <div key={book.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
            <div className="h-40 overflow-hidden bg-slate-100 relative group">
              <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => setBookToDelete(book)}
                  className="bg-red-500 text-white px-3 py-1 rounded text-sm font-medium hover:bg-red-600 transition-colors shadow-sm"
                >
                  Xóa
                </button>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-100">
                  {book.category}
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${book.available > 0 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  Kho: {book.available}/{book.totalQuantity}
                </span>
              </div>
              <h3 className="font-bold text-lg text-slate-800 leading-tight mb-1">{book.title}</h3>
              <p className="text-slate-500 text-sm mb-2">{book.author} • {book.year}</p>
              <p className="text-slate-600 text-sm line-clamp-3 mb-4 flex-1">
                {book.description || "Chưa có mô tả."}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Add Book Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Thêm Sách Mới</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tên sách</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
                  value={newBook.title}
                  onChange={e => setNewBook({...newBook, title: e.target.value})}
                  placeholder="Ví dụ: Đắc Nhân Tâm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tác giả</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={newBook.author}
                    onChange={e => setNewBook({...newBook, author: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Năm XB</label>
                  <input 
                    type="number" 
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={newBook.year}
                    onChange={e => setNewBook({...newBook, year: parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Thể loại</label>
                  <input 
                    type="text"
                    list="category-list"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={newBook.category}
                    onChange={e => setNewBook({...newBook, category: e.target.value})}
                    placeholder="Nhập hoặc chọn..."
                  />
                  <datalist id="category-list">
                    <option value="Văn học" />
                    <option value="Kinh tế" />
                    <option value="Khoa học" />
                    <option value="Công nghệ" />
                    <option value="Thiếu nhi" />
                    <option value="Kỹ năng" />
                    <option value="Lịch sử" />
                    <option value="Ngoại ngữ" />
                    <option value="Truyện tranh" />
                    <option value="Khác" />
                  </datalist>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Số lượng</label>
                  <input 
                    type="number" 
                    min="1"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                    value={newBook.totalQuantity}
                    onChange={e => setNewBook({...newBook, totalQuantity: parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Mô tả
                  <button 
                    type="button" 
                    onClick={handleGenerateDesc}
                    className="ml-2 text-xs text-brand-600 hover:text-brand-700 font-semibold disabled:opacity-50"
                    disabled={loadingAI || !newBook.title || !newBook.author}
                  >
                    {loadingAI ? 'Đang tạo...' : '✨ Tạo bằng AI'}
                  </button>
                </label>
                <textarea 
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none h-24 resize-none"
                  value={newBook.description}
                  onChange={e => setNewBook({...newBook, description: e.target.value})}
                  placeholder="Nhập mô tả hoặc sử dụng AI để tạo..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-700 font-medium hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
                >
                  Lưu Sách
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {bookToDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl transform transition-all scale-100">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Xác nhận xóa sách</h3>
              <p className="text-slate-500 mb-6">
                Bạn có chắc chắn muốn xóa cuốn sách <br/>
                <span className="font-semibold text-slate-800">"{bookToDelete.title}"</span>?
                <br/>
                Hành động này sẽ xóa dữ liệu sách khỏi hệ thống.
              </p>
              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => setBookToDelete(null)}
                  className="flex-1 px-4 py-2 text-slate-700 font-medium hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
                >
                  Hủy bỏ
                </button>
                <button 
                  onClick={() => {
                    onDeleteBook(bookToDelete.id);
                    setBookToDelete(null);
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                >
                  Xóa ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookManager;