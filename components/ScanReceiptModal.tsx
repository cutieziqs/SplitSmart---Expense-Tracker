
import React, { useState, useCallback, useRef } from 'react';
import { parseReceipt } from '../services/geminiService';
import { ParsedReceiptItem, Expense } from '../types';
import { CloseIcon, ScanIcon } from './icons';

interface ScanReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddExpenseFromScan: (expense: Partial<Expense>) => void;
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};

export const ScanReceiptModal: React.FC<ScanReceiptModalProps> = ({ isOpen, onClose, onAddExpenseFromScan }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [parsedItems, setParsedItems] = useState<ParsedReceiptItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = useCallback(() => {
    setImagePreview(null);
    setParsedItems([]);
    setIsLoading(false);
    setError(null);
  }, []);

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    resetState();
    setImagePreview(URL.createObjectURL(file));
    setIsLoading(true);

    try {
      const base64Image = await fileToBase64(file);
      const result = await parseReceipt(base64Image, file.type);
      setParsedItems(result);
    } catch (err) {
      setError('Failed to parse receipt. Please try another image.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirm = () => {
    if (parsedItems.length === 0) return;
    const totalAmount = parsedItems.reduce((sum, item) => sum + item.price, 0);
    const description = parsedItems.map(item => item.item).join(', ');

    const newExpense: Partial<Expense> = {
      description: `Receipt: ${description.substring(0, 100)}...`,
      amount: totalAmount,
    };
    onAddExpenseFromScan(newExpense);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center">
      <div className="bg-dark-card rounded-lg shadow-xl w-full max-w-md m-4 max-h-screen overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-brand-primary">Scan a Receipt</h2>
            <button onClick={handleClose} className="text-dark-subtext hover:text-white">
              <CloseIcon />
            </button>
          </div>

          <div className="space-y-4">
            {!imagePreview && (
              <div
                className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-brand-primary hover:bg-gray-700"
                onClick={() => fileInputRef.current?.click()}
              >
                <ScanIcon className="mx-auto h-12 w-12 text-dark-subtext" />
                <p className="mt-2 text-sm text-dark-subtext">Click to upload an image</p>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
              </div>
            )}

            {imagePreview && <img src={imagePreview} alt="Receipt preview" className="rounded-lg max-h-60 w-auto mx-auto" />}
            
            {isLoading && (
                <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary mx-auto"></div>
                    <p className="mt-2 text-dark-subtext">Analyzing receipt...</p>
                </div>
            )}

            {error && <p className="text-red-400 text-center">{error}</p>}
            
            {parsedItems.length > 0 && (
              <div>
                <h3 className="font-semibold text-dark-subtext mb-2">Parsed Items:</h3>
                <div className="max-h-48 overflow-y-auto space-y-2 bg-gray-900 p-3 rounded-md">
                  {parsedItems.map((item, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-700 p-2 rounded">
                      <span className="text-sm text-dark-text">{item.item}</span>
                      <span className="text-sm font-semibold text-brand-primary">${item.price.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 text-right font-bold text-lg">
                    Total: ${parsedItems.reduce((sum, item) => sum + item.price, 0).toFixed(2)}
                </div>
              </div>
            )}
            
            <div className="pt-4 flex justify-between items-center">
                <button type="button" onClick={() => fileInputRef.current?.click()} className="text-brand-primary hover:underline">
                  {imagePreview ? 'Choose another image' : ''}
                </button>
                <button
                onClick={handleConfirm}
                disabled={isLoading || parsedItems.length === 0}
                className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-6 rounded-lg shadow-lg transition-all disabled:bg-gray-500 disabled:cursor-not-allowed transform hover:scale-105"
                >
                Confirm & Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
