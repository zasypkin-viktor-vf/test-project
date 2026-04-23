function toInt(value) {
  const number = Number(value);
  return Number.isInteger(number) ? number : NaN;
}

function createReviewBody(summary, findings) {
  const findingLines = findings
    .filter((item) => item && item.trim())
    .map((item) => `- ${item.trim()}`)
    .join("\n");

  return [
    "## Automated PR Review",
    "",
    summary || "No summary provided.",
    "",
    "### Findings",
    findingLines || "- No findings generated.",
    "",
    "_Posted by Northline Review Bot demo app._",
  ].join("\n");
}

async function postPullRequestReview(payload) {
  const token = process.env.GITHUB_TOKEN;
  const dryRun = Boolean(payload.dryRun);
  if (!token && !dryRun) {
    return {
      ok: false,
      message: "GITHUB_TOKEN is missing. Add it in your environment before posting.",
    };
  }

  const owner = String(payload.owner || "").trim();
  const repo = String(payload.repo || "").trim();
  const pullNumber = toInt(payload.pullNumber);
  const summary = String(payload.summary || "").trim();
  const findings = Array.isArray(payload.findings) ? payload.findings : [];
  const event = ["COMMENT", "REQUEST_CHANGES", "APPROVE"].includes(payload.event)
    ? payload.event
    : "COMMENT";

  if (!owner || !repo || Number.isNaN(pullNumber)) {
    return {
      ok: false,
      message: "owner, repo, and pullNumber are required.",
    };
  }

  const body = createReviewBody(summary, findings);
  const endpoint = `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}/reviews`;

  const requestPayload = {
    body,
    event,
  };

  if (dryRun) {
    return {
      ok: true,
      message: "Dry run complete. No GitHub API call was made.",
      preview: {
        endpoint,
        payload: requestPayload,
      },
    };
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "northline-review-bot-demo",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: JSON.stringify(requestPayload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    return {
      ok: false,
      message: `GitHub API error (${response.status}): ${errorText}`,
    };
  }

  const data = await response.json();
  return {
    ok: true,
    message: `Review posted successfully (id: ${data.id}).`,
    url: data.html_url || "",
  };
}

module.exports = {
  postPullRequestReview,
};
