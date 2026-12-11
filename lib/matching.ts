import { createHash } from "node:crypto";
// A free, deterministic lexical embedding. Shared words contribute shared dimensions.
// This is deliberately lexical, and does not claim semantic embedding quality.
export function embedding(answers: string[]) {
  const vector = Array<number>(384).fill(0);
  for (const word of answers
    .slice(1, 8)
    .join(" ")
    .toLowerCase()
    .match(/[a-z]{3,}/g) || []) {
    const hash = createHash("sha256").update(word).digest();
    vector[hash.readUInt16BE(0) % 384] += hash[2] % 2 ? 1 : -1;
  }
  const norm = Math.sqrt(vector.reduce((sum, n) => sum + n * n, 0));
  return vector.map((n) => (norm ? n / norm : 0));
}
