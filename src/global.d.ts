interface ReviewPayload {
  owner: string;
  repo: string;
  pullNumber: string | number;
  summary: string;
  findings: string[];
}

interface ReviewResult {
  ok: boolean;
  message: string;
  url?: string;
}

interface Window {
  reviewBot?: {
    postReview: (payload: ReviewPayload) => Promise<ReviewResult>;
  };
}
