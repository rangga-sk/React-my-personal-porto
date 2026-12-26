import { usePortfolio } from '../../context/PortfolioContext';
import ContactLinks from '../ui/ContactLinks';

// Footer halaman detail. Di beranda, perannya dipegang section kontak.
export default function Footer() {
  const { profile } = usePortfolio();
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <h2>Get in touch</h2>
        <ContactLinks contacts={profile.contacts} />
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
      </div>
    </footer>
  );
}
