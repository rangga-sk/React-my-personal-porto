import { FlatHub } from '../flat/FlatScenes';
import { StackIcon } from '../ui/StackList';
import Stop from './Stop';

export default function Toolkit({ is3d, stack }) {
  if (stack.length === 0) return null;
  return (
    <Stop id="stack" stop="toolkit" ground="toolkit" art={!is3d && <FlatHub stack={stack} />}>
      <div className="label">
        <h2 className="label__title">Stack</h2>
        <ul className="toolkit">
          {stack.map((icon) => (
            <li key={icon.id}>
              <StackIcon icon={icon} />
              <span>{icon.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </Stop>
  );
}
