import { Link } from "react-router-dom";

export const Error = () => (
  <section className="error-page">
    <div>
      <span className="eyebrow">A little detour</span>
      <h1>404</h1>
      <p>We couldn’t find that page. Let’s get you back to the good stuff.</p>
      <Link className="button button-primary" to="/">Back to HungerHelp</Link>
    </div>
  </section>
);
