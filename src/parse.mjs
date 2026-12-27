// A JUnit XML reader small enough to audit. It handles both shapes in the wild:
// testcases nested in <testsuite> blocks (most CI tools) and testcases written
// straight under <testsuites> (what `node --test --test-reporter=junit` does).
export function parseJUnit(xml) {
  const results = [];
  const casePattern = /<testcase\b([^>]*?)(\/>|>([\s\S]*?)<\/testcase>)/g;
  let match;
  while ((match = casePattern.exec(xml)) !== null) {
    const head = match[1];
    const body = match[3] ?? '';
    const name = attr(head, 'name');
    if (!name) continue;
    const suite = suiteFor(xml, match.index) || attr(head, 'classname') || 'suite';
    let outcome = 'pass';
    if (/<failure\b/.test(body)) outcome = 'fail';
    else if (/<skipped\b/.test(body)) outcome = 'skip';
    results.push({
      suite: decode(suite),
      name: decode(name),
      time: Number(attr(head, 'time') ?? 0),
      outcome,
      message: (body.match(/<failure\b[^>]*\bmessage="([^"]*)"/) || [])[1] ?? null,
    });
  }
  return results.map((r) => ({ ...r, message: r.message ? decode(r.message) : null }));
}

function attr(head, name) {
  const m = head.match(new RegExp(`\\b${name}="([^"]*)"`));
  return m ? m[1] : null;
}

// The suite a testcase belongs to is the last <testsuite ...> opened before it.
function suiteFor(xml, index) {
  const before = xml.slice(0, index);
  const opens = [...before.matchAll(/<testsuite\b[^>]*\bname="([^"]*)"/g)];
  return opens.length ? opens[opens.length - 1][1] : null;
}

function decode(s) {
  return String(s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}
