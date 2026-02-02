// File: components/Filters.tsx
'use client';
import { useState } from 'react';

type Props = {
  participants: { id: string; name: string }[];
  onFilter: (filters: { text: string; participantId: string; fromDate: string; toDate: string; }) => void;
};

export default function Filters({ participants, onFilter }: Props) {
  const [text, setText] = useState('');
  const [participantId, setParticipantId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const apply = () => {
    onFilter({ text, participantId, fromDate, toDate });
  };

  return (
    <div className="p-4 bg-gray-100 rounded mb-4 space-y-2">
      <input className="w-full p-2 border rounded"
             type="text" placeholder="Search description"
             value={text} onChange={e => setText(e.target.value)} />
      <select className="w-full p-2 border rounded"
              value={participantId} onChange={e => setParticipantId(e.target.value)}>
        <option value="">All Participants</option>
        {participants.map(p => (
          <option key={p.id} value={p.id}>{p.name}</option>
        ))}
      </select>
      <div className="flex space-x-2">
        <input type="date" className="p-2 border rounded" value={fromDate} onChange={e => setFromDate(e.target.value)} />
        <input type="date" className="p-2 border rounded" value={toDate} onChange={e => setToDate(e.target.value)} />
      </div>
      <button onClick={apply} className="px-4 py-2 bg-blue-500 text-white rounded">Apply Filters</button>
    </div>
  );
}
