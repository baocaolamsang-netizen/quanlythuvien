export interface Book {
  id: string;
  title: string;
  author: string;
  year: number;
  totalQuantity: number;
  available: number;
  category: string;
  coverUrl?: string;
  description?: string;
}

export enum TransactionStatus {
  BORROWED = 'BORROWED',
  RETURNED = 'RETURNED',
}

export interface Transaction {
  id: string;
  bookId: string;
  bookTitle: string;
  borrowerName: string;
  borrowerClass?: string; // New field for Class/Department
  borrowDate: string; // ISO date string
  dueDate: string; // ISO date string
  returnDate?: string; // ISO date string
  status: TransactionStatus;
}

export interface DashboardStats {
  totalBooks: number;
  totalBorrowed: number;
  overdueCount: number;
  activeLoans: number;
}