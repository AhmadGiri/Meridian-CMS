import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// Membuka form "buat baru" bila halaman dituju lewat aksi cepat di dashboard
export default function useCreateIntent(allowed, onCreate) {
  const location = useLocation();
  const navigate = useNavigate();
  const [requested] = useState(() => Boolean(location.state?.create));

  useEffect(() => {
    if (!requested) return;
    if (allowed) onCreate();
    navigate(location.pathname, { replace: true, state: null });
    // Sengaja hanya sekali saat halaman dibuka
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
