const PDFDocument = require('pdfkit');
const { stringify } = require('csv-stringify/sync');

function transactionsToCsv(transactions) {
  return stringify(
    transactions.map((item) => ({
      type: item.type,
      amount: item.amount,
      category: item.category,
      date: item.date.toISOString().slice(0, 10),
      description: item.description,
      paymentMethod: item.paymentMethod
    })),
    { header: true }
  );
}

function reportToPdf(report) {
  const doc = new PDFDocument({ margin: 48 });
  const chunks = [];
  doc.on('data', (chunk) => chunks.push(chunk));

  doc.fontSize(22).text('AI Expense Tracker Pro Report', { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Period: ${report.period}`);
  doc.text(`Income: Rs. ${report.totals.income}`);
  doc.text(`Expenses: Rs. ${report.totals.expenses}`);
  doc.text(`Savings: Rs. ${report.totals.savings}`);
  doc.text(`Health Score: ${report.totals.healthScore}/100`);
  doc.moveDown();
  doc.fontSize(16).text('Summary');
  doc.fontSize(11).text(report.summary);
  doc.moveDown();
  doc.fontSize(16).text('Category Analysis');
  report.charts.categories.forEach((item) => doc.fontSize(11).text(`${item.category}: Rs. ${item.total}`));
  doc.end();

  return new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
  });
}

module.exports = { transactionsToCsv, reportToPdf };
