
import React, { useState, useMemo, useCallback } from 'react';
import { User, Expense, Split } from './types';
import { AddExpenseModal } from './components/AddExpenseModal';
import { ScanReceiptModal } from './components/ScanReceiptModal';
import { BalanceView } from './components/BalanceView';
import { ExpenseItem } from './components/ExpenseItem';
import { PlusIcon, ScanIcon, UsersIcon } from './components/icons';
import { ManageFriendsModal } from './components/ManageFriendsModal';

// Mock Data
const CURRENT_USER_ID = 'u1';

const initialUsers: User[] = [
  { id: 'u1', name: 'You', avatarUrl: 'https://i.pravatar.cc/150?u=u1' },
  { id: 'u2', name: 'Alice', avatarUrl: 'https://i.pravatar.cc/150?u=u2' },
  { id: 'u3', name: 'Bob', avatarUrl: 'https://i.pravatar.cc/150?u=u3' },
  { id: 'u4', name: 'Charlie', avatarUrl: 'https://i.pravatar.cc/150?u=u4' },
];

const initialExpenses: Expense[] = [
  {
    id: 'e1',
    description: 'Dinner at The Grand Bistro',
    amount: 120,
    paidBy: 'u2',
    date: '2024-07-28',
    splits: [
      { userId: 'u1', amount: 60 },
      { userId: 'u2', amount: 60 },
    ],
  },
  {
    id: 'e2',
    description: 'Groceries',
    amount: 75,
    paidBy: 'u1',
    date: '2024-07-27',
    splits: [
      { userId: 'u1', amount: 25 },
      { userId: 'u2', amount: 25 },
      { userId: 'u3', amount: 25 },
    ],
  },
  {
    id: 'e3',
    description: 'Movie Tickets',
    amount: 30,
    paidBy: 'u3',
    date: '2024-07-26',
    splits: [
      { userId: 'u1', amount: 15 },
      { userId: 'u3', amount: 15 },
    ],
  },
];

const App: React.FC = () => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [isAddModalOpen, setAddModalOpen] = useState(false);
  const [isScanModalOpen, setScanModalOpen] = useState(false);
  const [isManageFriendsModalOpen, setManageFriendsModalOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<Partial<Expense> | null>(null);

  const balances = useMemo(() => {
    const balanceMap = new Map<string, number>();
    users.forEach(user => {
      if (user.id !== CURRENT_USER_ID) {
        balanceMap.set(user.id, 0);
      }
    });

    expenses.forEach(expense => {
      if (expense.paidBy === CURRENT_USER_ID) {
        expense.splits.forEach(split => {
          if (split.userId !== CURRENT_USER_ID) {
            const currentBalance = balanceMap.get(split.userId) || 0;
            balanceMap.set(split.userId, currentBalance + split.amount);
          }
        });
      } else {
        const userSplit = expense.splits.find(s => s.userId === CURRENT_USER_ID);
        if (userSplit) {
          const currentBalance = balanceMap.get(expense.paidBy) || 0;
          balanceMap.set(expense.paidBy, currentBalance - userSplit.amount);
        }
      }
    });

    return balanceMap;
  }, [expenses, users]);

  const handleAddExpense = useCallback((expense: Omit<Expense, 'id'>) => {
    setExpenses(prev => [{ ...expense, id: `e${Date.now()}` }, ...prev]);
    setAddModalOpen(false);
    setExpenseToEdit(null);
  }, []);
  
  const handleScannedExpense = useCallback((scannedExpense: Partial<Expense>) => {
    setExpenseToEdit(scannedExpense);
    setScanModalOpen(false);
    setAddModalOpen(true);
  }, []);

  const handleAddUser = useCallback((name: string) => {
    if (name.trim() === '') return;
    const newUser: User = {
      id: `u${Date.now()}`,
      name: name.trim(),
      avatarUrl: `https://i.pravatar.cc/150?u=${Date.now()}`,
    };
    setUsers(prev => [...prev, newUser]);
  }, []);

  const handleRemoveUser = useCallback((userId: string) => {
    // A more robust implementation would prevent removing users involved in unsettled expenses.
    // For simplicity, we'll allow removal. The user's name will appear as 'Unknown' in past expenses.
    setUsers(prev => prev.filter(user => user.id !== userId));
  }, []);


  return (
    <div className="min-h-screen bg-dark-bg font-sans">
      <header className="bg-dark-card shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-brand-primary tracking-wider">SplitSmart</h1>
          <button onClick={() => setManageFriendsModalOpen(true)} className="flex items-center gap-2 text-dark-subtext hover:text-brand-primary transition-colors py-2 px-3 rounded-lg hover:bg-gray-700">
            <UsersIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Manage Friends</span>
          </button>
        </div>
      </header>

      <main className="container mx-auto p-4 pb-28">
        <BalanceView balances={balances} users={users} />
        
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4 text-dark-subtext">Recent Expenses</h2>
          <div className="space-y-4">
            {expenses.length > 0 ? (
              expenses.map(expense => <ExpenseItem key={expense.id} expense={expense} users={users} currentUserId={CURRENT_USER_ID} />)
            ) : (
              <div className="text-center py-10 bg-dark-card rounded-lg">
                <p className="text-dark-subtext">No expenses yet. Add one to get started!</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-dark-bg bg-opacity-80 backdrop-blur-sm flex justify-center items-center gap-4 border-t border-gray-700">
          <button onClick={() => setAddModalOpen(true)} className="flex items-center gap-2 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105">
            <PlusIcon />
            <span>Add Expense</span>
          </button>
          <button onClick={() => setScanModalOpen(true)} className="flex items-center gap-2 bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-6 rounded-full shadow-lg transition-transform transform hover:scale-105">
            <ScanIcon />
            <span>Scan Receipt</span>
          </button>
      </div>

      {isAddModalOpen && (
        <AddExpenseModal
          isOpen={isAddModalOpen}
          onClose={() => { setAddModalOpen(false); setExpenseToEdit(null); }}
          onAddExpense={handleAddExpense}
          users={users}
          currentUserId={CURRENT_USER_ID}
          initialExpense={expenseToEdit}
        />
      )}
      {isScanModalOpen && (
        <ScanReceiptModal
          isOpen={isScanModalOpen}
          onClose={() => setScanModalOpen(false)}
          onAddExpenseFromScan={handleScannedExpense}
        />
      )}
      {isManageFriendsModalOpen && (
        <ManageFriendsModal
          isOpen={isManageFriendsModalOpen}
          onClose={() => setManageFriendsModalOpen(false)}
          users={users}
          onAddUser={handleAddUser}
          onRemoveUser={handleRemoveUser}
          currentUserId={CURRENT_USER_ID}
        />
      )}
    </div>
  );
};

export default App;
