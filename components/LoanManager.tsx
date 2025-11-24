import React, { useState } from 'react';
import { Book, Transaction, TransactionStatus } from '../types';

interface LoanManagerProps {
  books: Book[];
  transactions: Transaction[];
  onBorrow: (bookId: string, borrower: string, borrowerClass: string, days: number) => void;
  onReturn: (transactionId: string) => void;
}

const LoanManager: React.FC<LoanManagerProps> = ({ books, transactions, onBorrow, onReturn }) => {
  const [selectedBookId, setSelectedBookId] = useState('');
  const [borrowerName, setBorrowerName] = useState('');
  const [borrowerClass, setBorrowerClass] = useState('');
  const [daysToBorrow, setDaysToBorrow] = useState(7);
  const [filterType, setFilterType] = useState<'ALL' | 'BORROWED' | 'OVERDUE'>('ALL');

  const availableBooks = books.filter(b => b.available > 0);

  const handleBorrow = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedBookId && borrowerName) {
      onBorrow(selectedBookId, borrowerName, borrowerClass, daysToBorrow);
      setBorrowerName('');
      setBorrowerClass('');
      setSelectedBookId('');
    }
  };

  const filteredTransactions = transactions.filter(t => {
    if (filterType === 'BORROWED') return t.status === TransactionStatus.BORROWED;
    if (filterType === 'OVERDUE') {
        const isOverdue = new Date(t.dueDate) < new Date() && t.status === TransactionStatus.BORROWED;
        return isOverdue;
    }
    return true;
  }).sort((a, b) => new Date(b.borrowDate).getTime() - new Date(a.borrowDate).getTime());

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Borrow Form */}
      <div className="lg:col-span-1">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 sticky top-6">
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-600"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>
            Tạo Phiếu Mượn
          </h3>
          <form onSubmit={handleBorrow} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Chọn Sách</label>
              <select 
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                value={selectedBookId}
                onChange={e => setSelectedBookId(e.target.value)}
              >
                <option value="">-- Chọn sách có sẵn --</option>
                {availableBooks.map(book => (
                  <option key={book.id} value={book.id}>
                    {book.title} (Còn: {book.available})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Tên Người Mượn</label>
              <input 
                required
                type="text" 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                placeholder="Nhập tên học viên/độc giả"
                value={borrowerName}
                onChange={e => setBorrowerName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Lớp / Phòng Ban</label>
              <input 
                type="text" 
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                placeholder="VD: 12A1, CNTT..."
                value={borrowerClass}
                onChange={e => setBorrowerClass(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Thời gian mượn (ngày)</label>
              <input 
                type="number" 
                min="1"
                max="30"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none"
                value={daysToBorrow}
                onChange={e => setDaysToBorrow(parseInt(e.target.value))}
              />
            </div>
            <button 
              type="submit"
              disabled={!selectedBookId || !borrowerName}
              className="w-full py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50 shadow-sm"
            >
              Xác Nhận Mượn
            </button>
          </form>
        </div>
      </div>

      {/* Transactions List */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-slate-800">Danh Sách Mượn Trả</h3>
            <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
                <button 
                    onClick={() => setFilterType('ALL')}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${filterType === 'ALL' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Tất cả
                </button>
                <button 
                    onClick={() => setFilterType('BORROWED')}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${filterType === 'BORROWED' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Đang mượn
                </button>
                 <button 
                    onClick={() => setFilterType('OVERDUE')}
                    className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${filterType === 'OVERDUE' ? 'bg-white text-red-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Quá hạn
                </button>
            </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 text-sm border-b border-slate-100">
                <th className="p-4 font-semibold">Độc giả</th>
                <th className="p-4 font-semibold">Sách</th>
                <th className="p-4 font-semibold">Ngày mượn</th>
                <th className="p-4 font-semibold">Hạn trả</th>
                <th className="p-4 font-semibold">Trạng thái</th>
                <th className="p-4 font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length === 0 ? (
                 <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">Không có giao dịch nào.</td>
                 </tr>
              ) : (
                  filteredTransactions.map(t => {
                    const isOverdue = new Date(t.dueDate) < new Date() && t.status === TransactionStatus.BORROWED;
                    return (
                        <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4">
                            <div className="font-medium text-slate-800">{t.borrowerName}</div>
                            {t.borrowerClass && <div className="text-xs text-slate-500 font-medium px-1.5 py-0.5 bg-slate-100 rounded inline-block mt-1">{t.borrowerClass}</div>}
                        </td>
                        <td className="p-4 text-sm font-medium text-slate-700">
                            {t.bookTitle}
                        </td>
                        <td className="p-4 text-sm text-slate-600">
                            {new Date(t.borrowDate).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="p-4 text-sm text-slate-600">
                             <span className={isOverdue ? "text-red-600 font-semibold" : ""}>
                                {new Date(t.dueDate).toLocaleDateString('vi-VN')}
                             </span>
                        </td>
                        <td className="p-4">
                            {t.status === TransactionStatus.BORROWED ? (
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${isOverdue ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                                    {isOverdue ? 'Quá hạn' : 'Đang mượn'}
                                </span>
                            ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                                    Đã trả
                                </span>
                            )}
                        </td>
                        <td className="p-4 text-right">
                            {t.status === TransactionStatus.BORROWED && (
                                <button 
                                    onClick={() => onReturn(t.id)}
                                    className="text-sm text-brand-600 hover:text-brand-800 font-medium bg-brand-50 hover:bg-brand-100 px-3 py-1 rounded transition-colors"
                                >
                                    Trả Sách
                                </button>
                            )}
                            {t.status === TransactionStatus.RETURNED && (
                                <span className="text-xs text-slate-400">
                                    Xong ngày {t.returnDate ? new Date(t.returnDate).toLocaleDateString('vi-VN') : ''}
                                </span>
                            )}
                        </td>
                        </tr>
                    );
                  })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LoanManager;