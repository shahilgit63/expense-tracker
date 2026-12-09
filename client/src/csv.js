const HEADERS = ['Date', 'Title', 'Category', 'Amount'];

// Wrap a value in quotes. A leading = + - @ could be run as a formula
// by Excel, so we put an apostrophe in front to keep it as plain text.
function cell(value) {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function expensesToCsv(expenses) {
  const rows = expenses.map((e) => [e.date.slice(0, 10), e.title, e.category, e.amount]);
  return [HEADERS, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}

// Make the browser download the text as a file.
export function downloadCsv(filename, csv) {
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}