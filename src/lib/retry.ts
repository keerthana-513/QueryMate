export type Failed = { sql: string; error: string };
type Attempt = { sql: string; explanation: string; clarify?: string; options?: string[] };

// generate SQL, run it; if the database rejects it, send the error back and try again
export async function withRetry<T>(
  generate: (failed?: Failed) => Promise<Attempt>,
  run: (sql: string) => Promise<T>,
  canRetry: (error: unknown) => boolean,
  maxRetries = 3,
) {
  let failed: Failed | undefined;
  for (let retries = 0; ; retries++) {
    const answer = await generate(failed);
    if (!answer.sql) return { ...answer, retries, result: null };
    try {
      return { ...answer, retries, result: await run(answer.sql) };
    } catch (error) {
      if (!canRetry(error) || retries === maxRetries) throw error;
      failed = { sql: answer.sql, error: (error as Error).message };
    }
  }
}
