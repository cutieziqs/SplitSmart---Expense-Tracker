
import React, { useState } from 'react';
import { User } from '../types';
import { CloseIcon, PlusIcon, TrashIcon } from './icons';

interface ManageFriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  onAddUser: (name: string) => void;
  onRemoveUser: (userId: string) => void;
  currentUserId: string;
}

export const ManageFriendsModal: React.FC<ManageFriendsModalProps> = ({ isOpen, onClose, users, onAddUser, onRemoveUser, currentUserId }) => {
  const [newFriendName, setNewFriendName] = useState('');

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFriendName.trim()) {
      onAddUser(newFriendName.trim());
      setNewFriendName('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
      <div className="bg-dark-card rounded-lg shadow-xl w-full max-w-md m-4 max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-gray-700">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-brand-primary">Manage Friends</h2>
            <button onClick={onClose} className="text-dark-subtext hover:text-white">
              <CloseIcon />
            </button>
          </div>
        </div>
        
        <div className="p-6 overflow-y-auto space-y-4">
          <h3 className="text-lg font-semibold text-dark-subtext">Your Friends</h3>
          <div className="space-y-2">
            {users.filter(u => u.id !== currentUserId).map(user => (
              <div key={user.id} className="flex items-center justify-between bg-gray-700 p-2 rounded-md">
                <div className="flex items-center gap-3">
                  <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full" />
                  <span className="text-dark-text">{user.name}</span>
                </div>
                <button 
                  onClick={() => onRemoveUser(user.id)} 
                  className="text-red-400 hover:text-red-200 p-2 rounded-full hover:bg-red-500/20 transition-colors"
                  aria-label={`Remove ${user.name}`}
                >
                  <TrashIcon className="w-5 h-5"/>
                </button>
              </div>
            ))}
            {users.length <= 1 && (
              <p className="text-sm text-dark-subtext text-center py-4">You haven't added any friends yet.</p>
            )}
          </div>
        </div>
        
        <div className="p-6 border-t border-gray-700 mt-auto bg-gray-900/50 rounded-b-lg">
          <h3 className="text-lg font-semibold text-dark-subtext mb-2">Add New Friend</h3>
          <form onSubmit={handleAddFriend} className="flex gap-2">
            <input 
              type="text" 
              value={newFriendName}
              onChange={e => setNewFriendName(e.target.value)}
              placeholder="Enter friend's name"
              required
              className="flex-grow bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
            />
            <button 
              type="submit" 
              className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-md shadow-lg transition-transform transform hover:scale-105 flex items-center gap-2"
              aria-label="Add new friend"
            >
              <PlusIcon className="w-5 h-5" />
              <span>Add</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
