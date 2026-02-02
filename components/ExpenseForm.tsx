'use client';

import React from 'react';

interface ExpenseFormProps {
  participants: Array<{ id: string; name: string }>;
  onSubmit: (data: {
    description: string;
    amount: number;
    paidBy: string;
    splitAmong: string[];
  }) => Promise<void>;
  isLoading?: boolean;
  onCancel?: () => void;
}

export default function ExpenseForm({
  participants,
  onSubmit,
  isLoading = false,
  onCancel,
}: ExpenseFormProps) {
  const [description, setDescription] = React.useState('');
  const [amount, setAmount] = React.useState('');
  const [paidBy, setPaidBy] = React.useState('');
  const [splitAmong, setSplitAmong] = React.useState<string[]>([]);
  const [error, setError] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!description.trim() || !amount || !paidBy || splitAmong.length === 0) {
      setError('All fields are required');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        description,
        amount: parseFloat(amount),
        paidBy,
        splitAmong,
      });
      setDescription('');
      setAmount('');
      setPaidBy('');
      setSplitAmong([]);
    } catch (err) {
      setError('Failed to submit form');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleParticipant = (id: string) => {
    setSplitAmong((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">{error}</p>
        </div>
      )}

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <input
          type="text"
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="e.g., Dinner"
        />
      </div>

      <div>
        <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
          Amount
        </label>
        <input
          type="number"
          id="amount"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          placeholder="0.00"
        />
      </div>

      <div>
        <label htmlFor="paidBy" className="block text-sm font-medium text-gray-700">
          Paid By
        </label>
        <select
          id="paidBy"
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Select a participant...</option>
          {participants.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Split Among</label>
        <div className="space-y-2">
          {participants.map((p) => (
            <div key={p.id} className="flex items-center">
              <input
                type="checkbox"
                id={`split-${p.id}`}
                checked={splitAmong.includes(p.id)}
                onChange={() => toggleParticipant(p.id)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor={`split-${p.id}`} className="ml-2 block text-sm text-gray-900">
                {p.name}
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex space-x-4">
        <button
          type="submit"
          disabled={isLoading || isSubmitting}
          className="flex-1 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
