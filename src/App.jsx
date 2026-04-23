import { useMemo, useState } from "react";

const featuredProducts = [
  {
    name: "Arctic Bloom Espresso",
    price: "$18",
    notes: "Cocoa nibs, bergamot, red apple",
  },
  {
    name: "Fjord Filter Roast",
    price: "$16",
    notes: "Toffee, blackberry, chamomile",
  },
  {
    name: "Midnight Decaf",
    price: "$17",
    notes: "Molasses, walnut, dried fig",
  },
];

const roadmap = [
  "Parse PR metadata and changed files",
  "Generate structured findings and severity",
  "Build contextual summary for reviewer",
  "Publish review comment to GitHub PR",
];

const testimonials = [
  {
    quote: "Northline turned our morning queue into a ritual. Even our remote team asks what blend we serve.",
    author: "Lena, Studio Manager at Skag Labs",
  },
  {
    quote: "The subscription planner is simple, and the roast profile cards are perfect for staff training.",
    author: "Ishan, Head of Ops at Harbor Works",
  },
];

function buildFindingsFromText(changeText) {
  const lines = changeText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const findings = [];

  if (lines.some((line) => line.toLowerCase().includes("token"))) {
    findings.push("Potential secret handling change detected; verify no sensitive values are logged.");
  }

  if (lines.some((line) => line.toLowerCase().includes("checkout"))) {
    findings.push("Checkout flow touched; request regression tests for failed payment and retry paths.");
  }

  if (lines.some((line) => line.toLowerCase().includes("price"))) {
    findings.push("Pricing logic changed; confirm rounding and currency formatting remain consistent.");
  }

  if (findings.length === 0) {
    findings.push("No high-risk keywords detected. Recommend standard smoke tests before merge.");
  }

  return findings;
}

export default function App() {
  const [changeNotes, setChangeNotes] = useState(
    "Updated checkout pricing hook\nAdjusted cart discount validation\nAdded token masking in logs",
  );
  const [summary, setSummary] = useState(
    "This PR updates checkout behavior and applies additional safety around logs.",
  );
  const [owner, setOwner] = useState("zasypkin-viktor-vf");
  const [repo, setRepo] = useState("test-project");
  const [pullNumber, setPullNumber] = useState("1");
  const [status, setStatus] = useState("Idle");
  const [isPosting, setIsPosting] = useState(false);

  const findings = useMemo(() => buildFindingsFromText(changeNotes), [changeNotes]);

  async function handlePostReview() {
    if (!window.reviewBot?.postReview) {
      setStatus("reviewBot bridge is unavailable in this environment.");
      return;
    }

    setIsPosting(true);
    setStatus("Posting automated review to GitHub...");

    try {
      const result = await window.reviewBot.postReview({
        owner,
        repo,
        pullNumber,
        summary,
        findings,
      });

      if (result.ok) {
        setStatus(result.url ? `${result.message} ${result.url}` : result.message);
      } else {
        setStatus(result.message || "Failed to post review.");
      }
    } catch (error) {
      setStatus(`Unexpected error: ${error.message}`);
    } finally {
      setIsPosting(false);
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <p className="badge">Northline Coffee Atelier</p>
        <h1>Specialty Coffee Shopfront with a Built-In PR Review Bot Demo</h1>
        <p className="hero-copy">
          This desktop app looks like a premium roastery storefront, while the real value is the automation panel
          used to demonstrate how your tool can generate and publish pull request reviews on GitHub.
        </p>
      </header>

      <section className="products">
        {featuredProducts.map((product) => (
          <article className="card" key={product.name}>
            <p className="price">{product.price}</p>
            <h2>{product.name}</h2>
            <p>{product.notes}</p>
            <button type="button">Add to Cart</button>
          </article>
        ))}
      </section>

      <section className="storyline">
        <article className="story-panel">
          <h2>From Nordic Docks to Urban Cafes</h2>
          <p>
            Northline sources micro-lots from high-altitude farms, then profiles each roast in small batches. The
            desktop storefront showcases a realistic commerce narrative so the automation demo feels anchored in a
            real business context.
          </p>
          <p>
            Every product card is paired with tasting notes, while the review bot panel demonstrates how internal
            engineering workflows can live side-by-side with customer-facing surfaces.
          </p>
        </article>

        <article className="testimonial-panel">
          <h2>What Partners Say</h2>
          {testimonials.map((item) => (
            <blockquote key={item.author}>
              <p>{item.quote}</p>
              <cite>{item.author}</cite>
            </blockquote>
          ))}
        </article>
      </section>

      <section className="automation">
        <div className="roadmap">
          <h2>Automation Storyline</h2>
          <ol>
            {roadmap.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <div className="panel">
          <h2>PR Review Bot Console</h2>

          <label>
            PR Change Notes
            <textarea value={changeNotes} onChange={(event) => setChangeNotes(event.target.value)} rows={5} />
          </label>

          <label>
            Review Summary
            <textarea value={summary} onChange={(event) => setSummary(event.target.value)} rows={3} />
          </label>

          <div className="grid">
            <label>
              Owner
              <input value={owner} onChange={(event) => setOwner(event.target.value)} />
            </label>
            <label>
              Repository
              <input value={repo} onChange={(event) => setRepo(event.target.value)} />
            </label>
            <label>
              Pull Number
              <input value={pullNumber} onChange={(event) => setPullNumber(event.target.value)} />
            </label>
          </div>

          <div className="findings">
            <h3>Generated Findings</h3>
            <ul>
              {findings.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <button type="button" className="post" onClick={handlePostReview} disabled={isPosting}>
            {isPosting ? "Posting..." : "Post Review to GitHub"}
          </button>
          <p className="status">{status}</p>
        </div>
      </section>
    </div>
  );
}
