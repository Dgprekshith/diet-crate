import { crates, sampleMenu } from "../data/catalog.js";

export default function SampleMenu() {
  return (
    <section className="section" id="menu">
      <div className="container">
        <div className="sec-head">
          <p className="eyebrow">Sample menu</p>
          <h2>A peek at <em>next week&rsquo;s menu</em></h2>
        </div>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Sample weekly menu">
          <table>
            <thead>
              <tr><th scope="col">Day</th>{crates.map((c) => <th scope="col" key={c.id}>{c.name}</th>)}</tr>
            </thead>
            <tbody>
              {sampleMenu.map((row) => (
                <tr key={row.day}><th scope="row">{row.day}</th>{crates.map((c) => <td key={c.id}>{row[c.id]}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine">Sample menu. Actual meals rotate every week.</p>
      </div>
    </section>
  );
}
