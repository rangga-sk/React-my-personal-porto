export default function Loader() {
  return (
    <div className="loader" role="status">
      <div className="loader__belt" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p>Loading</p>
    </div>
  );
}
