import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { demoLogin, errorMessage, getLanding, saveSession } from '../config/api';

// Only shows when the database holds a demo account to sign in to.
export default function DemoButton({ className }: { className: string }) {
  const navigate = useNavigate();
  const [available, setAvailable] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getLanding()
      .then(res => setAvailable(res.data.demoAvailable))
      .catch(() => setAvailable(false));
  }, []);

  const handleClick = async () => {
    setBusy(true);
    try {
      saveSession((await demoLogin()).data);
      navigate('/home', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error));
      setBusy(false);
    }
  };

  if (!available) return null;
  return (
    <button type="button" onClick={handleClick} disabled={busy} className={className}>
      {busy ? 'Opening demo...' : 'Try demo'}
    </button>
  );
}
