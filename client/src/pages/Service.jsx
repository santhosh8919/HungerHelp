import { Link } from "react-router-dom";

const ways = [
  {
    number: "01",
    icon: "🍲",
    title: "For food donors",
    copy: "Create a donor account, add the food you can share, and keep an eye on pickup requests from your dashboard.",
    link: "Create a donor account",
  },
  {
    number: "02",
    icon: "🏡",
    title: "For community groups",
    copy: "Register as a receiver to browse current listings, claim a donation, and coordinate collection with the donor.",
    link: "Join as a receiver",
  },
  {
    number: "03",
    icon: "📦",
    title: "A clear handoff",
    copy: "Each listing includes the food, quantity, pickup location and contact details so both sides know what to expect.",
    link: "Find out about us",
  },
];

export const Service = () => (
  <>
    <section className="section-pad">
      <div className="container">
        <span className="eyebrow">How it works</span>
        <h1 className="section-title">Sharing food can be simple.</h1>
        <p className="section-copy">
          HungerHelp helps people with surplus food connect with local organizations
          that can put it to good use.
        </p>
        <div className="info-grid" style={{ marginTop: 40 }}>
          {ways.map((way) => (
            <article className="card info-card" key={way.number}>
              <div className="step-top">
                <span className="food-mark" aria-hidden="true">{way.icon}</span>
                <span className="step-number">{way.number}</span>
              </div>
              <h3>{way.title}</h3>
              <p>{way.copy}</p>
              <Link className="text-link" to={way.number === "03" ? "/about" : "/register"}>
                {way.link} <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
    <section className="home-join">
      <div className="container home-join-inner">
        <div>
          <span className="eyebrow">Ready when you are</span>
          <h2>Make your next meal matter.</h2>
          <p>Join the people helping good food find its next home.</p>
        </div>
        <Link className="button button-light" to="/register">Get started <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
  </>
);
