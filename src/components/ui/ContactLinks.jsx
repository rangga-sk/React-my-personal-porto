import { ContactIcon } from './Icons';

export default function ContactLinks({ contacts }) {
  if (contacts.length === 0) return null;
  return (
    <ul className="contact-links">
      {contacts.map(({ label, href }) => {
        const isMail = href.startsWith('mailto:');
        return (
          <li key={href}>
            <a
              href={href}
              className="btn btn--primary"
              target={isMail ? undefined : '_blank'}
              rel={isMail ? undefined : 'noreferrer'}
            >
              <ContactIcon label={label} />
              {label}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
