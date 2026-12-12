const roles = [
  {
    name: "Chairperson",
    description:
      "Leads the SK, presides over its meetings, and sits in the Sangguniang Barangay.",
  },
  {
    name: "SK Kagawad",
    description:
      "Seven elected members who propose and support youth programs and resolutions.",
  },
  {
    name: "Secretary",
    description: "Keeps the records, minutes, and documents of the council.",
  },
  {
    name: "Treasurer",
    description: "Looks after SK funds and keeps the financial records.",
  },
  {
    name: "Katipunan ng Kabataan",
    description:
      "All registered youth of the barangay, aged 15 to 30. The people the SK serves.",
  },
  {
    name: "Youth Plans",
    description:
      "A three-year youth development plan and a yearly investment program guide the work.",
  },
];

export function HomeCouncil() {
  return (
    <section
      id="council"
      className="home-council"
      aria-labelledby="council-title"
    >
      <header className="section-head" data-reveal>
        <div>
          <p className="section-kicker">How we are organized</p>
          <h2 className="section-title" id="council-title">
            The Council
          </h2>
        </div>
        <p className="section-lede">
          The Sangguniang Kabataan works under Republic Act No. 10742, the SK
          Reform Act of 2015.
        </p>
      </header>

      <div className="council-grid" data-reveal-group>
        {roles.map((role, index) => (
          <article className="council-card" key={role.name}>
            <span className="council-index">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="council-name">{role.name}</h3>
              <p className="council-description">{role.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
