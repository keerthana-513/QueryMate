export class BlockedError extends Error {}

const BANNED = /\b(insert|update|delete|drop|alter|create|truncate|grant|revoke|copy|into|set_config|information_schema|pg_\w+)\b/i;

// allow only one read query; anything else is blocked
export function cleanSql(sql: string): string {
  const query = sql.trim().replace(/;+$/, "");
  if (!/^(select|with)\b/i.test(query)) throw new BlockedError("Only SELECT queries are allowed.");
  if (query.includes(";")) throw new BlockedError("Only one query at a time.");
  if (BANNED.test(query)) throw new BlockedError("This query uses a blocked word.");
  return query;
}
