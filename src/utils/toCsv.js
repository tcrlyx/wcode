
export function toCsv(rows, cols) {

  const head = cols.join(',')
  const body = rows.map(r =>
    cols.map(c => {
      let v = (r[c] ?? '').toString().replace(/"/g, '""');
      // 纯数字，加'
      if (/^\d{11,}$/.test(v)) v = "'" + v;
      return `"${v}"`;
    }).join(',')
  ).join('\n');
  console.log(rows, body)
  const blob = new Blob([`\ufeff${head}\n${body}`], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `table_${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}