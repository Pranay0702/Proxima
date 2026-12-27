import { useState } from 'react';
import { toast } from 'react-toastify';
import { connectUser, disconnectUser, errorMessage } from '../config/api';
import type { ConnectionStatus, User1 } from '../interfaces/register.interface';

const LABELS: Record<ConnectionStatus, string> = {
  none: 'Connect',
  pending: 'Pending (withdraw)',
  incoming: 'Accept',
  connected: 'Connected',
};

interface ConnectButtonProps {
  user: User1;
  onChange: (userId: string, status: ConnectionStatus) => void;
}

export default function ConnectButton({ user, onChange }: ConnectButtonProps) {
  const [busy, setBusy] = useState(false);
  const status = user.connectionStatus ?? 'none';

  const run = async (request: typeof connectUser) => {
    setBusy(true);
    try {
      const res = await request(user._id);
      onChange(user._id, res.data.connectionStatus);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const handleClick = () => {
    if (status === 'connected' && !window.confirm(`Remove ${user.username} from your connections?`)) return;
    run(status === 'none' || status === 'incoming' ? connectUser : disconnectUser);
  };

  return (
    <div className="w-full flex gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={handleClick}
        className="flex-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-2 rounded-xl transition-all border border-indigo-500/20 disabled:opacity-50"
      >
        {LABELS[status]}
      </button>
      {status === 'incoming' && (
        <button
          type="button"
          disabled={busy}
          onClick={() => run(disconnectUser)}
          className="text-xs font-semibold text-slate-400 hover:text-slate-200 px-3 py-2 rounded-xl border border-slate-800 transition-all disabled:opacity-50"
        >
          Ignore
        </button>
      )}
    </div>
  );
}
