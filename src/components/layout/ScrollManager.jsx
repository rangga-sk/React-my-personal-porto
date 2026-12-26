import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const CURTAIN_MS = 320;

function scrollToHash(hash, behavior) {
  const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (target) target.scrollIntoView({ behavior });
  else window.scrollTo({ top: 0, behavior });
}

// Scroll ke section saat URL punya hash (mis. /#projects), selain itu kembali ke atas halaman.
// Pindah halaman langsung sampai. Di beranda 3D menu juga langsung sampai, supaya truk dan kamera
// tidak melesat melewati seluruh rute. Tirai hanya untuk tombol "Back to start".
export default function ScrollManager() {
  const { pathname, hash, key, state } = useLocation();
  const wantsCurtain = useNavigationType() !== 'POP' && Boolean(state?.curtain);
  const last = useRef({});
  const curtainRef = useRef(null);

  useEffect(() => {
    // StrictMode menjalankan efek dua kali saat halaman dibuka; lokasi yang sama cukup sekali.
    if (last.current.key === key) return undefined;
    const samePage = last.current.pathname === pathname;
    last.current = { pathname, key };
    if (!samePage) {
      scrollToHash(hash, 'instant');
      return undefined;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.querySelector('.home--3d') || reduced) {
      scrollToHash(hash, 'auto');
      return undefined;
    }
    if (!wantsCurtain) {
      scrollToHash(hash, 'instant');
      return undefined;
    }
    const curtain = curtainRef.current;
    curtain.dataset.state = 'closing';
    const timers = [
      setTimeout(() => {
        scrollToHash(hash, 'instant');
        curtain.dataset.state = 'opening';
      }, CURTAIN_MS),
      setTimeout(() => {
        curtain.dataset.state = 'idle';
      }, CURTAIN_MS * 2 + 80),
    ];
    return () => {
      timers.forEach(clearTimeout);
      curtain.dataset.state = 'idle';
    };
  }, [pathname, hash, key, wantsCurtain]);

  return <div ref={curtainRef} className="curtain" data-state="idle" aria-hidden="true" />;
}
