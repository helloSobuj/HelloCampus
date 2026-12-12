export interface AttendanceReport {
  title: string
  school: string
  date: string
  columns: string[]
  rows: string[][]
}

export function downloadAttendanceCsv(report: AttendanceReport, dateLabel: string, schoolLabel: string) {
  const rows = report.rows.map((row) => [report.date, report.school, ...row])
  const csv = [[dateLabel, schoolLabel, ...report.columns], ...rows].map((row) => row.map((value) => {
    // Prevent spreadsheets from treating a field as a formula.
    const text = /^[\s]*[=+@-]/.test(value) ? "'" + value : value
    return '"' + text.replaceAll('"', '""') + '"'
  }).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'attendance-' + report.date + '.csv'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function downloadAttendancePdf(report: AttendanceReport, fontFamily: string) {
  const { jsPDF } = await import('jspdf')
  // Canvas uses the browser's Bengali shaping and the app's bundled fonts.
  await document.fonts.load('28px ' + fontFamily, report.columns.join('') + report.rows.flat().join(''))
  const pdf = new jsPDF({ compress: true })
  const canvas = document.createElement('canvas')
  canvas.width = 1190
  canvas.height = 1684
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Unable to render the attendance report')
  const pageSize = 23
  const pageCount = Math.ceil(report.rows.length / pageSize)
  for (let page = 0; page < pageCount; page++) {
    if (page) pdf.addPage()
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#101828'
    ctx.font = 'bold 42px ' + fontFamily
    ctx.fillText(report.title, 56, 88, 1078)
    ctx.font = '28px ' + fontFamily
    ctx.fillText(report.school + ' · ' + report.date, 56, 141, 1078)
    const rows = [report.columns, ...report.rows.slice(page * pageSize, (page + 1) * pageSize)]
    rows.forEach((row, index) => {
      const y = 182 + index * 55
      ctx.fillStyle = index === 0 ? '#dce5ee' : index % 2 ? '#f2f5f8' : '#ffffff'
      ctx.fillRect(56, y, 1078, 55)
      ctx.fillStyle = '#101828'
      const columns = [56, 244, 586, 910, 1134]
      row.forEach((value, column) => ctx.fillText(value, columns[column]! + 12, y + 36, columns[column + 1]! - columns[column]! - 24))
    })
    ctx.fillText((page + 1) + ' / ' + pageCount, 56, 1570)
    pdf.addImage(canvas, 'PNG', 0, 0, 210, 297, undefined, 'FAST')
  }
  pdf.save('attendance-' + report.date + '.pdf')
}
