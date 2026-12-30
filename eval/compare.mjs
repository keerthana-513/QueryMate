// numbers are rounded to 2 decimals, so "599.00" equals 599
const clean = (v) => (v !== null && v !== "" && !isNaN(v) ? Number(v).toFixed(2) : String(v));

// same number of rows, and every expected value is in a matching row.
// extra columns are allowed; column names and row order are ignored.
export function sameResult(expected, actual) {
  if (expected.length !== actual.length) return false;
  const left = actual.map((row) => row.map(clean));
  return expected.every((row) => {
    const found = left.findIndex((other) => {
      const values = [...other];
      return row.map(clean).every((v) => {
        const at = values.indexOf(v);
        if (at >= 0) values.splice(at, 1);
        return at >= 0;
      });
    });
    if (found >= 0) left.splice(found, 1);
    return found >= 0;
  });
}
