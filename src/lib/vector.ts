import { pipeline } from '@xenova/transformers';

let embeddingPipeline: any = null;

export async function getEmbeddingPipeline(): Promise<any> {
  if (!embeddingPipeline) {
    embeddingPipeline = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  return embeddingPipeline;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const pipe = await getEmbeddingPipeline();
  const output = await pipe(text, { pooling: 'mean', normalize: true });
  return Array.from(output.data) as number[];
}

export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function computeSemanticSimilarity(candidateText: string, jobText: string): Promise<number> {
  const [candidateEmbedding, jobEmbedding] = await Promise.all([
    generateEmbedding(candidateText),
    generateEmbedding(jobText)
  ]);
  return cosineSimilarity(candidateEmbedding, jobEmbedding);
}
