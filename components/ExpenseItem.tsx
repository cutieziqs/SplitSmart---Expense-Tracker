
import React from 'react';
import { Expense, User } from '../types';
import { CalendarIcon, UserIcon } from './icons';

interface ExpenseItemProps {
  expense: Expense;
  users: User[];
  currentUserId: string;
}

export const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, users, currentUserId }) => {
  const paidByUser = users.find(u => u.id === expense.paidBy);
  const userSplit = expense.splits.find(s => s.userId === currentUserId);

  let summaryText: React.ReactNode;
  if (expense.paidBy === currentUserId) {
    summaryText = <span className="text-green-400">You are owed ${ (expense.amount - (userSplit?.amount || 0)).toFixed(2)}</span>;
  } else if (userSplit) {
    summaryText = <span className="text-red-400">You owe ${userSplit.amount.toFixed(2)}</span>;
  } else {
    summaryText = <span className="text-dark-subtext">You are not involved</span>;
  }

  return (
    <div className="bg-dark-card p-4 rounded-lg shadow-md flex items-start gap-4 transition-transform transform hover:scale-[1.02]">
      <div className="flex-shrink-0 w-16 h-16 bg-brand-secondary rounded-md flex flex-col items-center justify-center">
        <span className="text-xs text-brand-primary">{new Date(expense.date).toLocaleDateString('en-US', { month: 'short' })}</span>
        <span className="text-2xl font-bold text-white">{new Date(expense.date).getDate()}</span>
      </div>
      <div className="flex-grow">
        <h3 className="font-bold text-lg text-dark-text">{expense.description}</h3>
        <p className="text-sm text-dark-subtext flex items-center gap-2 mt-1">
          <UserIcon className="h-4 w-4" />
          {paidByUser?.name || 'Unknown'} paid ${expense.amount.toFixed(2)}
        </p>
        <div className="mt-2 text-sm font-semibold">
            {summaryText}
        </div>
      </div>
    </div>
  );
};
