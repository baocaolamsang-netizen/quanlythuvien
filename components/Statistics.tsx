import React from 'react';
import { Transaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';

interface StatisticsProps {
  transactions: Transaction[];
}

const Statistics: React.FC<StatisticsProps> = ({ transactions }) => {
  const COLORS = ['#0d9488', '#14b8a6', '#5eead4', '#99f6e4', '#ccfbf1'];
  const COLORS_PIE = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // --- Process Data ---

  // 1. Time Stats (Week, Month, Year)
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  
  // Calculate loans per month for current year
  const monthlyData = Array(12).fill(0).map((_, i) => ({
    name: `T${i + 1}`,
    value: 0
  }));

  transactions.forEach(t => {
    const d = new Date(t.borrowDate);
    if (d.getFullYear() === currentYear) {
      monthlyData[d.getMonth()].value += 1;
    }
  });

  // Calculate summary counts
  const loansThisYear = transactions.filter(t => new Date(t.borrowDate).getFullYear() === currentYear).length;
  const loansThisMonth = transactions.filter(t => {
    const d = new Date(t.borrowDate);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  }).length;

  // Simple "This Week" calculation (last 7 days)
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const loansThisWeek = transactions.filter(t => new Date(t.borrowDate) >= oneWeekAgo).length;


  // 2. Top Books
  const bookCounts: Record<string, number> = {};
  transactions.forEach(t => {
    bookCounts[t.bookTitle] = (bookCounts[t.bookTitle] || 0) + 1;
  });
  
  const topBooksData = Object.entries(bookCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5); // Top 5

  // 3. Top Classes (Lớp)
  const classCounts: Record<string, number> = {};
  transactions.forEach(t => {
    const className = t.borrowerClass || 'Khác';
    classCounts[className] = (classCounts[className] || 0) + 1;
  });

  const topClassesData = Object.entries(classCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5); // Top 5

  return (
    <div className="space-y-8 animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800">Thống Kê Hoạt Động</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Lượt mượn Tuần qua</p>
            <p className="text-3xl font-bold text-brand-600 mt-2">{loansThisWeek}</p>
          </div>
          <div className="p-3 bg-brand-50 rounded-full text-brand-600">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Lượt mượn Tháng này</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">{loansThisMonth}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-full text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Lượt mượn Năm nay</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">{loansThisYear}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-full text-purple-600">
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"/></svg>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Trend Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 col-span-1 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-700 mb-6">Biểu Đồ Mượn Sách Theo Tháng ({currentYear})</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{fill: '#f1f5f9'}}
                />
                <Bar dataKey="value" name="Lượt mượn" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Books Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-700 mb-6">Top 5 Sách Được Mượn Nhiều Nhất</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topBooksData} layout="vertical" margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} />
                <YAxis dataKey="name" type="category" width={140} tick={{fontSize: 12}} />
                <Tooltip />
                <Bar dataKey="value" name="Lượt mượn" radius={[0, 4, 4, 0]} barSize={24}>
                  {topBooksData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Classes Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-700 mb-6">Top Lớp/Đơn Vị Mượn Nhiều Nhất</h3>
          <div className="h-80 w-full flex items-center justify-center">
            {topClassesData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                    data={topClassesData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    >
                    {topClassesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS_PIE[index % COLORS_PIE.length]} />
                    ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
                </ResponsiveContainer>
            ) : (
                <p className="text-slate-400">Chưa có dữ liệu lớp.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;