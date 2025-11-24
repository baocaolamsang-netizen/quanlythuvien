import React from 'react';
import { Book, Transaction, TransactionStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  books: Book[];
  transactions: Transaction[];
}

const Dashboard: React.FC<DashboardProps> = ({ books, transactions }) => {
  // Calculate Stats
  const totalBooks = books.reduce((acc, book) => acc + book.totalQuantity, 0);
  const activeLoans = transactions.filter(t => t.status === TransactionStatus.BORROWED).length;
  const returnedLoans = transactions.filter(t => t.status === TransactionStatus.RETURNED).length;
  
  const today = new Date();
  const overdueCount = transactions.filter(t => {
    if (t.status === TransactionStatus.RETURNED) return false;
    const dueDate = new Date(t.dueDate);
    return dueDate < today;
  }).length;

  const categoryData = books.reduce((acc: any[], book) => {
    const existing = acc.find(item => item.name === book.category);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: book.category, value: 1 });
    }
    return acc;
  }, []);

  const COLORS = ['#0d9488', '#0f766e', '#14b8a6', '#5eead4', '#99f6e4'];

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800">Tổng Quan Thư Viện</h2>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 font-medium">Tổng đầu sách</p>
          <p className="text-3xl font-bold text-slate-800 mt-2">{books.length}</p>
          <p className="text-xs text-slate-400 mt-1">{totalBooks} bản sách</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 font-medium">Đang cho mượn</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{activeLoans}</p>
          <p className="text-xs text-slate-400 mt-1">Giao dịch đang hoạt động</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 font-medium">Quá hạn trả</p>
          <p className="text-3xl font-bold text-red-500 mt-2">{overdueCount}</p>
          <p className="text-xs text-slate-400 mt-1">Cần nhắc nhở</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <p className="text-sm text-slate-500 font-medium">Đã hoàn thành</p>
          <p className="text-3xl font-bold text-emerald-600 mt-2">{returnedLoans}</p>
          <p className="text-xs text-slate-400 mt-1">Lượt trả sách</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-700 mb-4">Phân Bố Sách Theo Thể Loại</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12}} />
              <Tooltip cursor={{fill: 'transparent'}} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
