import React from 'react';
import { User } from '../types';

interface BalanceViewProps {
  balances: Map<string, number>;
  users: User[];
}

export const BalanceView: React.FC<BalanceViewProps> = ({ balances, users }) => {
  const userMap = new Map(users.map(u => [u.id, u]));

  const youOwe: { user: User; amount: number }[] = [];
  const owesYou: { user: User; amount: number }[] = [];
  let totalOwedToYou = 0;
  let totalYouOwe = 0;

  // A for...of loop is used here to ensure TypeScript can correctly narrow the type of 'user' after the check.
  for (const [userId, amount] of balances.entries()) {
    const user = userMap.get(userId);
    if (!user) continue;

    if (amount > 0) {
      owesYou.push({ user, amount });
      totalOwedToYou += amount;
    } else if (amount < 0) {
      youOwe.push({ user, amount: -amount });
      totalYouOwe += -amount;
    }
  }

  const overallBalance = totalOwedToYou - totalYouOwe;

  return (
    <div className="bg-dark-card p-6 rounded-lg shadow-xl">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-dark-text">Your Balance</h2>
        <div className={`px-4 py-1 text-lg font-bold rounded-full ${overallBalance >= 0 ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
          {overallBalance >= 0 ? '+' : '-'}${Math.abs(overallBalance).toFixed(2)}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-green-400 font-semibold mb-2">They Owe You (${totalOwedToYou.toFixed(2)})</h3>
          <div className="space-y-2">
            {owesYou.length > 0 ? (
              owesYou.map(({ user, amount }) => (
                <div key={user.id} className="flex justify-between items-center bg-gray-700 p-2 rounded">
                  <span className="text-dark-subtext">{user.name}</span>
                  <span className="font-semibold text-green-400">${amount.toFixed(2)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-dark-subtext">No one owes you money.</p>
            )}
          </div>
        </div>
        <div>
          <h3 className="text-red-400 font-semibold mb-2">You Owe (${totalYouOwe.toFixed(2)})</h3>
          <div className="space-y-2">
            {youOwe.length > 0 ? (
              youOwe.map(({ user, amount }) => (
                <div key={user.id} className="flex justify-between items-center bg-gray-700 p-2 rounded">
                  <span className="text-dark-subtext">{user.name}</span>
                  <span className="font-semibold text-red-400">${amount.toFixed(2)}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-dark-subtext">You don't owe anyone money.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
