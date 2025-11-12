
import React, { useState, useEffect, useMemo } from 'react';
import { User, Expense, Split } from '../types';
import { CloseIcon } from './icons';

interface AddExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  users: User[];
  currentUserId: string;
  initialExpense?: Partial<Expense> | null;
}

export const AddExpenseModal: React.FC<AddExpenseModalProps> = ({ isOpen, onClose, onAddExpense, users, currentUserId, initialExpense }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [paidBy, setPaidBy] = useState(currentUserId);
  const [participants, setParticipants] = useState<string[]>([currentUserId]);

  useEffect(() => {
    if (initialExpense) {
      setDescription(initialExpense.description || '');
      setAmount(initialExpense.amount || '');
      setPaidBy(initialExpense.paidBy || currentUserId);
      setParticipants(initialExpense.splits?.map(s => s.userId) || [currentUserId]);
    }
  }, [initialExpense, currentUserId]);

  const availableUsers = useMemo(() => users, [users]);

  const handleParticipantToggle = (userId: string) => {
    setParticipants(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || amount === '' || amount <= 0 || participants.length === 0) {
      alert('Please fill all fields correctly.');
      return;
    }

    const splitAmount = amount / participants.length;
    const splits: Split[] = participants.map(userId => ({
      userId,
      amount: parseFloat(splitAmount.toFixed(2)),
    }));

    // Adjust for rounding errors on the last person
    const totalSplit = splits.reduce((sum, s) => sum + s.amount, 0);
    const roundingDiff = amount - totalSplit;
    if (roundingDiff !== 0 && splits.length > 0) {
        splits[splits.length-1].amount += roundingDiff;
    }

    onAddExpense({
      description,
      amount,
      paidBy,
      date: new Date().toISOString().split('T')[0],
      splits,
    });
    // Reset form is handled in parent component
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
      <div className="bg-dark-card rounded-lg shadow-xl w-full max-w-md m-4 max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-brand-primary">Add an Expense</h2>
            <button onClick={onClose} className="text-dark-subtext hover:text-white">
              <CloseIcon />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-dark-subtext">Description</label>
              <input type="text" id="description" value={description} onChange={e => setDescription(e.target.value)} required className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary" />
            </div>
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-dark-subtext">Amount ($)</label>
              <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value === '' ? '' : parseFloat(e.target.value))} required min="0.01" step="0.01" className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary" />
            </div>
            <div>
              <label htmlFor="paidBy" className="block text-sm font-medium text-dark-subtext">Paid by</label>
              <select id="paidBy" value={paidBy} onChange={e => setPaidBy(e.target.value)} className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary">
                {availableUsers.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-sm font-medium text-dark-subtext">Split between</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {availableUsers.map(user => (
                  <button type="button" key={user.id} onClick={() => handleParticipantToggle(user.id)} className={`p-2 rounded-md text-sm text-left flex items-center gap-2 transition-colors ${participants.includes(user.id) ? 'bg-brand-secondary text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                    <img src={user.avatarUrl} alt={user.name} className="w-6 h-6 rounded-full" />
                    <span>{user.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-4 flex justify-end">
              <button type="submit" className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-6 rounded-lg shadow-lg transition-transform transform hover:scale-105">
                Save Expense
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
