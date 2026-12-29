import { Link } from "react-router-dom";

export const About = () => (
  <>
    <section className="section-pad">
      <div className="container story-layout">
        <div>
          <span className="eyebrow">Why HungerHelp</span>
          <h1 className="section-title">A better way to pass good food forward.</h1>
          <p className="section-copy">
            Every day, perfectly good food is left without a place to go while
            neighbors and community kitchens are looking for support. HungerHelp
            makes that connection easier, one local pickup at a time.
          </p>
          <Link className="button button-primary" to="/register">Join the community <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="contact-art">
          <img src="/images/aboutus.png" alt="A community sharing food together" />
        </div>
      </div>
    </section>
    <section className="section-pad" style={{ background: "#eef2e8" }}>
      <div className="container info-grid">
        <article className="card info-card">
          <span className="food-mark" aria-hidden="true">🌱</span>
          <h3>Less waste</h3>
          <p>Good food should nourish people, not end up forgotten. Sharing starts with making it visible.</p>
        </article>
        <article className="card info-card">
          <span className="food-mark" aria-hidden="true">💛</span>
          <h3>More care</h3>
          <p>Local donors and community organizations can make a meaningful difference together.</p>
        </article>
        <article className="card info-card">
          <span className="food-mark" aria-hidden="true">🫶</span>
          <h3>Stronger neighbors</h3>
          <p>When sharing is simple, the whole community has one more way to show up for each other.</p>
        </article>
      </div>
    </section>
  </>
);
