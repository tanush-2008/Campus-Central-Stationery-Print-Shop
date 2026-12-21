import { SERVICE_CATEGORIES, SHOP_INFO } from '../data/sampleQueue';

export default function About() {
  return (
    <div className="page-stack">
      <div className="page-header">
        <h1>About {SHOP_INFO.name}</h1>
      </div>

      <section className="card">
        <h2>Problem Statement</h2>
        <p className="body-text">
          Students often wait in long queues at campus stationery shops to
          purchase notebooks, printing materials, stationery items, and other
          supplies without a simple way to check their queue position or current
          token status.
        </p>
      </section>

      <div className="about-grid">
        <section className="card">
          <h2>Available Services</h2>
          <ul className="styled-list">
            {SERVICE_CATEGORIES.map((service) => (
              <li key={service}>{service}</li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Shop Details</h2>
          <div className="shop-details-list">
            <p>
              <strong>Location:</strong> {SHOP_INFO.location}
            </p>
            <p>
              <strong>Hours:</strong> {SHOP_INFO.hours}
            </p>
          </div>
        </section>
      </div>

      <section className="card">
        <h2>Queue Business Rules</h2>
        <ul className="styled-list">
          <li>Each successful token request receives a unique token number.</li>
          <li>New regular tokens are added to the waiting queue.</li>
          <li>The queue operates on a first-come, first-served basis.</li>
          <li>Only one token is served at a time.</li>
          <li>Completed tokens are removed from the active waiting queue.</li>
          <li>Queue data persists locally in browser LocalStorage.</li>
        </ul>
      </section>
    </div>
  );
}
