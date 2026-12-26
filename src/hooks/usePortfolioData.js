import { useCallback, useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore/lite';
import { db } from '../../firebase';
import { localProjects } from '../data/projects';
import {
  mergeProjects,
  normalizeAbout,
  normalizeExperience,
  normalizeProfile,
  parseMode,
} from '../lib/portfolio';

const MIN_LOADING_MS = 700;

async function readDoc(id) {
  const snapshot = await getDoc(doc(db, 'data-profile', id));
  return snapshot.exists() ? snapshot.data() : {};
}

// Flag yang gagal dibaca tidak boleh menjatuhkan seluruh halaman: cukup kembali ke 2D.
async function readMode() {
  try {
    return parseMode(await readDoc('5-flag'));
  } catch (error) {
    console.warn('5-flag could not be read, using 2D:', error);
    return '2d';
  }
}

export default function usePortfolioData() {
  const [state, setState] = useState({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const startedAt = Date.now();

    async function fetchData() {
      setState({ status: 'loading' });
      try {
        const [name, about, experience, project, mode] = await Promise.all([
          readDoc('1-full-name'),
          readDoc('2-full-about'),
          readDoc('3-full-experience'),
          readDoc('4-full-project'),
          readMode(),
        ]);

        const next = {
          status: 'ready',
          mode,
          profile: normalizeProfile(name),
          about: normalizeAbout(about),
          experience: normalizeExperience(experience),
          projects: mergeProjects(project.data, localProjects),
        };

        // Loader tetap tampil sebentar agar tidak berkedip saat data cepat termuat
        const wait = Math.max(0, MIN_LOADING_MS - (Date.now() - startedAt));
        setTimeout(() => isMounted && setState(next), wait);
      } catch (error) {
        console.error('Error fetching data:', error);
        if (isMounted) setState({ status: 'error', error });
      }
    }

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, reload };
}
