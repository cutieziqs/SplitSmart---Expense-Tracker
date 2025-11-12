
export interface User {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface Split {
  userId: string;
  amount: number;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  date: string;
  splits: Split[];
}

export interface ParsedReceiptItem {
  item: string;
  price: number;
}
