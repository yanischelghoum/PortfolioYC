import LensLink from './components/lens/LensLink';

export default function NotFound() {
  return (
    <div data-scroll="" className="scroll">
      <div className="hero">
        <h1 data-title="" className="h1-page">
          Page <span className="b">not found.</span>
        </h1>
        <p data-in="" className="lede">
          This page does not exist, or not anymore.
        </p>
        <div data-in="" className="ctas">
          <LensLink href="/" data-mag="" className="btn btn-dark">
            Back to home
          </LensLink>
        </div>
      </div>
    </div>
  );
}
