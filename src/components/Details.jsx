import { BRAND, PERKS, SPECS } from "../config.js";

export default function Details() {
  return (
    <section className="band">
      <dl className="specs">
        {SPECS.map((s) => (
          <div key={s.term}>
            <dt>{s.term}</dt>
            <dd>
              {s.value}
              <small>{s.note}</small>
            </dd>
          </div>
        ))}
      </dl>
      <ul className="perks">
        {PERKS.map((p) => (
          <li key={p.title}>
            <b>{p.title}</b>
            <span>{p.text}</span>
          </li>
        ))}
      </ul>
      <footer className="foot">
        <span>{BRAND.name}</span>
        <span>Made in Nigeria</span>
      </footer>
    </section>
  );
}
