import { describe, expect, it } from 'vitest';
import {
  mergeProjects,
  normalizeAbout,
  normalizeExperience,
  normalizeProfile,
  normalizeProject,
  parseMode,
} from './portfolio';
import { collectStack, findIcon } from './stack';

describe('parseMode', () => {
  it.each([
    [{ flagger: '3' }, '3d'],
    [{ flagger: 3 }, '3d'],
    [{ flagger: ' 3 ' }, '3d'],
    [{ flagger: '2' }, '2d'],
    [{ flagger: 2 }, '2d'],
    [{ flagger: '' }, '2d'],
    [{ flagger: null }, '2d'],
    [{}, '2d'],
    [undefined, '2d'],
  ])('%o → %s', (raw, mode) => expect(parseMode(raw)).toBe(mode));
});

describe('normalizers', () => {
  it('hides the "Coming Soon" job and symbol-only skills', () => {
    const jobs = normalizeExperience({
      data: [
        { judul: 'IT Programmer', skills: ['Redis', '...'] },
        { judul: 'Coming Soon', skills: ['----'] },
      ],
    });
    expect(jobs.map((job) => job.role)).toEqual(['IT Programmer']);
    expect(jobs[0].skills).toEqual(['Redis']);
  });

  it('never exposes the profile photo', () => {
    const about = normalizeAbout({ aboutaddr: { img_profile: 'data:image/jpeg;base64,xx' } });
    expect(JSON.stringify(about)).not.toContain('base64');
  });

  it('accepts both Firestore project shapes', () => {
    const [a, b] = mergeProjects([
      { judul: 'Sahabat Wahana', desc: 'One. Two.', image_base: ['a.png'] },
      { title: 'Bun Dashboard', description: 'Three.', slug: 'bun' },
    ]);
    expect(a).toMatchObject({ slug: 'sahabat-wahana', summary: 'One.', cover: 'a.png' });
    expect(b).toMatchObject({ slug: 'bun', title: 'Bun Dashboard', cover: '' });
  });

  it('lets a local project override the Firestore one with the same slug', () => {
    const merged = mergeProjects([{ judul: 'Sahabat Wahana', year: 2024 }], [{ slug: 'sahabat-wahana', role: 'Dev' }]);
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({ title: 'Sahabat Wahana', year: '2024', role: 'Dev' });
  });

  it('survives missing documents', () => {
    expect(normalizeProfile()).toMatchObject({ name: '', contacts: [] });
    expect(normalizeExperience()).toEqual([]);
    expect(mergeProjects()).toEqual([]);
    expect(normalizeProject()).toMatchObject({ title: 'Untitled project', stack: [] });
  });

  it('repairs a contact link with a single slash', () => {
    const { contacts } = normalizeProfile({ contact: ['Linkedin | https:/linkedin.com/in/x'] });
    expect(contacts).toEqual([{ label: 'Linkedin', href: 'https://linkedin.com/in/x' }]);
  });
});

describe('stack icons', () => {
  it.each([
    'Quasar Framework', 'Perl', 'Cordova', 'Mysql', 'Elasticsearch', 'Logstash', 'Kibana', 'Redis',
    'Python', 'MySQL', 'PHP', 'Bun', 'React Js', 'TypeScript', 'Tailwind CSS', 'JWT', 'Chatwoot API',
    'REST API', 'RESTful API', 'Vue.js', 'Basic Docker',
  ])('has an icon for %s', (name) => expect(findIcon(name)?.path).toBeTruthy());

  it('returns null for skills without a logo', () => {
    expect(findIcon('Front-end Coding')).toBeNull();
    expect(findIcon('constructor')).toBeNull();
    expect(findIcon()).toBeNull();
  });

  it('merges projects first, splits combined skills and removes duplicates', () => {
    const stack = collectStack(
      [{ stack: ['Mysql', 'Bun'] }, { stack: ['MySQL'] }],
      [{ skills: ['Html, Css, Js', 'PHP, PHP OOP', 'Front-end Coding'] }],
    );
    expect(stack.map((icon) => icon.id)).toEqual(['mysql', 'bun', 'html5', 'css', 'javascript', 'php']);
  });
});
