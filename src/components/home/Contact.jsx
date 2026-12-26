import { usePortfolio } from '../../context/PortfolioContext';
import { FlatCustomer } from '../flat/FlatScenes';
import ContactLinks from '../ui/ContactLinks';
import Stop from './Stop';

export default function Contact({ is3d }) {
  const { profile } = usePortfolio();
  return (
    <Stop id="contact" stop="contact" ground="contact" art={!is3d && <FlatCustomer />}>
      <div className="label label--yellow">
        <div className="label__row">
          <h2 className="contact__title">Get in touch</h2>
          <p>I’m open to new opportunities. Pick whichever channel suits you.</p>
          <ContactLinks contacts={profile.contacts} />
        </div>
        <footer className="label__foot">
          © {new Date().getFullYear()} {profile.name}
        </footer>
      </div>
    </Stop>
  );
}
