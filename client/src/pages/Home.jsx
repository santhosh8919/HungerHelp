import { Link } from "react-router-dom";
import "./Home.css";

const steps = [
  {
    number: "01",
    title: "Share what you have",
    copy: "Food businesses, farms and neighbors post good food that is ready to be shared.",
    icon: "🥬",
  },
  {
    number: "02",
    title: "Find a nearby match",
    copy: "Community organizations browse available donations and claim what they can use.",
    icon: "📍",
  },
  {
    number: "03",
    title: "Get it where it matters",
    copy: "Coordinate a pickup directly and turn surplus into a meal for someone nearby.",
    icon: "🤝",
  },
];

export const Home = () => (
  <>
    <section className="hero">
      <div className="hero-shade" />
      <div className="container hero-content">
        <div className="hero-copy">
          <span className="hero-kicker"><span /> A little less waste. A lot more care.</span>
          <h1>Good food deserves <em>a good home.</em></h1>
          <p>
            HungerHelp brings local food donors and community organizations together
            to make sharing surplus simple.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary hero-main-cta" to="/register">
              Be part of the change <span aria-hidden="true">↗</span>
            </Link>
            <Link className="hero-text-link" to="/service">See how it works <span aria-hidden="true">↓</span></Link>
          </div>
        </div>
        <div className="hero-note">
          <span className="hero-note-icon" aria-hidden="true">✳</span>
          <div>
            <strong>Good food, shared locally</strong>
            <span>Small connections make lasting change.</span>
          </div>
        </div>
      </div>
      <div className="hero-caption">A community-powered way to pass good food forward.</div>
    </section>

    <section className="impact-strip">
      <div className="container impact-inner">
        <p>Food has the power to bring us together.</p>
        <span>One shared meal can make someone’s day.</span>
        <Link to="/about" className="text-link">Our story <span aria-hidden="true">↗</span></Link>
      </div>
    </section>

    <section className="section-pad home-how" id="how-it-works">
      <div className="container">
        <div className="home-section-heading">
          <div>
            <span className="eyebrow">Good food goes further</span>
            <h2 className="section-title">A simple way to share more.</h2>
          </div>
          <p className="section-copy">
            The best food stories don’t end at the kitchen door. We help your
            extra find a table, a neighborhood and a new purpose.
          </p>
        </div>
        <div className="info-grid home-steps">
          {steps.map((step) => (
            <article className="card info-card" key={step.number}>
              <div className="step-top">
                <span className="food-mark" aria-hidden="true">{step.icon}</span>
                <span className="step-number">{step.number}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="home-join">
      <div className="container home-join-inner">
        <div>
          <span className="eyebrow">Pass it forward</span>
          <h2>There’s room at the table for everyone.</h2>
          <p>Join as a food donor or a community organization and make your next good thing count.</p>
        </div>
        <Link className="button button-light" to="/register">Get started <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
  </>
);
