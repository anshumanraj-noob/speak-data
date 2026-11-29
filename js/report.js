class SpeakDataReport {
  constructor() {
    this.CURRENCY_FORMAT = '₹#,##0.00';
  }

  _formatTime(isoString) {
    if (!isoString) return '';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return String(isoString);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  _formatINR(amount) {
    const n = Number(amount) || 0;
    return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  formatSummary(sales) {
    const list = Array.isArray(sales) ? sales : [];
    const byCustomer = {};
    const byItem = {};
    let grandTotal = 0;
    let totalPaid = 0;
    let totalPending = 0;

    for (const s of list) {
      if (!s) continue;
      const total = Number(s.total) || 0;
      const qty = Number(s.quantity) || 0;
      const customer = String(s.customer || 'Walk-in').trim() || 'Walk-in';
      const item = String(s.item || 'Item').trim() || 'Item';
      const isPending = s.paymentStatus === 'pending';

      grandTotal += total;
      if (isPending) {
        totalPending += total;
      } else {
        totalPaid += total;
      }

      if (!byCustomer[customer]) {
        byCustomer[customer] = { totalAmount: 0, paid: 0, pending: 0, count: 0 };
      }
      byCustomer[customer].totalAmount += total;
      byCustomer[customer].count += 1;
      if (isPending) {
        byCustomer[customer].pending += total;
      } else {
        byCustomer[customer].paid += total;
      }

      if (!byItem[item]) {
        byItem[item] = { totalQty: 0, totalAmount: 0, count: 0 };
      }
      byItem[item].totalQty += qty;
      byItem[item].totalAmount += total;
      byItem[item].count += 1;
    }

    return {
      byCustomer,
      byItem,
      grandTotal,
      totalPaid,
      totalPending,
      saleCount: list.length
    };
  }

  _autoFitColumns(ws, rows) {
    if (!rows || rows.length === 0) return;
    const colCount = rows[0].length;
    const widths = [];
    for (let c = 0; c < colCount; c++) {
      let maxLen = 10;
      for (let r = 0; r < rows.length; r++) {
        const val = rows[r][c] == null ? '' : String(rows[r][c]);
        if (val.length > maxLen) {
          maxLen = Math.min(val.length + 2, 42);
        }
      }
      widths.push({ wch: maxLen });
    }
    ws['!cols'] = widths;
  }

  generateExcel(sales, ownerConfig) {
    const list = Array.isArray(sales) ? sales : [];
    const summary = this.formatSummary(list);

    if (typeof window === 'undefined' || !window.XLSX) {
      // Fallback CSV blob if SheetJS CDN failed to load offline
      const csvLines = [
        'S.No.,Time,Item,Qty,Price/Unit,Total,Customer,Payment,Sold By,Narration',
        ...list.map((s, idx) =>
          [
            s.serialNo ?? idx + 1,
            this._formatTime(s.timestamp),
            `"${String(s.item || '').replace(/"/g, '""')}"`,
            s.quantity ?? 0,
            s.pricePerUnit ?? 0,
            s.total ?? 0,
            `"${String(s.customer || '').replace(/"/g, '""')}"`,
            s.paymentStatus || 'paid',
            `"${String(s.soldBy || '').replace(/"/g, '""')}"`,
            `"${String(s.narration || '').replace(/"/g, '""')}"`
          ].join(',')
        ),
        `,,,,Grand Total,${summary.grandTotal},,,,`
      ];
      return new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    }

    const XLSX = window.XLSX;
    const wb = XLSX.utils.book_new();

    // Sheet 1: Sales Log
    const logRows = [
      ['S.No.', 'Time', 'Item', 'Qty', 'Price/Unit', 'Total', 'Customer', 'Payment', 'Sold By', 'Narration']
    ];
    list.forEach((s, idx) => {
      logRows.push([
        s.serialNo ?? idx + 1,
        this._formatTime(s.timestamp),
        s.item || '',
        Number(s.quantity) || 0,
        Number(s.pricePerUnit) || 0,
        Number(s.total) || 0,
        s.customer || 'Walk-in',
        s.paymentStatus === 'pending' ? 'Pending' : 'Paid',
        s.soldBy || '',
        s.narration || ''
      ]);
    });
    logRows.push(['', '', 'GRAND TOTAL', '', '', summary.grandTotal, '', '', '', '']);

    const wsLog = XLSX.utils.aoa_to_sheet(logRows);
    this._autoFitColumns(wsLog, logRows);
    XLSX.utils.book_append_sheet(wb, wsLog, 'Sales Log');

    // Sheet 2: By Customer
    const custRows = [['Customer', 'Total Amount', 'Paid', 'Pending']];
    Object.entries(summary.byCustomer).forEach(([cust, stats]) => {
      custRows.push([cust, stats.totalAmount, stats.paid, stats.pending]);
    });
    custRows.push(['TOTAL', summary.grandTotal, summary.totalPaid, summary.totalPending]);

    const wsCust = XLSX.utils.aoa_to_sheet(custRows);
    this._autoFitColumns(wsCust, custRows);
    XLSX.utils.book_append_sheet(wb, wsCust, 'By Customer');

    // Sheet 3: By Item
    const itemRows = [['Item', 'Total Qty', 'Total Amount']];
    Object.entries(summary.byItem).forEach(([item, stats]) => {
      itemRows.push([item, stats.totalQty, stats.totalAmount]);
    });
    itemRows.push(['TOTAL', '', summary.grandTotal]);

    const wsItem = XLSX.utils.aoa_to_sheet(itemRows);
    this._autoFitColumns(wsItem, itemRows);
    XLSX.utils.book_append_sheet(wb, wsItem, 'By Item');

    const wbOut = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbOut], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }

  _getReportFilename(soldByName) {
    const now = new Date();
    const date = now.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-');
    const safeName = String(soldByName || 'Report').replace(/[^a-zA-Z0-9\u0900-\u097F ]/g, '').trim().replace(/\s+/g, '_');
    return `SpeakData_${safeName}_${date}.xlsx`;
  }

  _buildWhatsAppNote(sales, soldByName) {
    const list = Array.isArray(sales) ? sales : [];
    const summary = this.formatSummary(list);
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    const lines = [
      `📊 *Speak Data — Daily Sales Report*`,
      `👤 *Salesperson:* ${soldByName || 'Unknown'}`,
      `📅 *Date:* ${dateStr}`,
      ``,
      `💰 *Grand Total: ${this._formatINR(summary.grandTotal)}*`,
      `✅ Paid: ${this._formatINR(summary.totalPaid)}`,
      `⏳ Pending: ${this._formatINR(summary.totalPending)}`,
      `🛒 Total Entries: ${summary.saleCount}`,
      ``,
      `📎 *Excel report file sent separately — please check your Downloads folder.*`
    ];
    return lines.join('\n');
  }

  _buildEmailBody(sales, soldByName) {
    const list = Array.isArray(sales) ? sales : [];
    const summary = this.formatSummary(list);
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const filename = this._getReportFilename(soldByName);

    const lines = [
      `Speak Data — Daily Sales Report`,
      `Salesperson: ${soldByName || 'Unknown'}`,
      `Date: ${dateStr}`,
      ``,
      `Grand Total: ${this._formatINR(summary.grandTotal)}`,
      `Paid: ${this._formatINR(summary.totalPaid)} | Pending: ${this._formatINR(summary.totalPending)}`,
      `Total Entries: ${summary.saleCount}`,
      ``,
      `By Customer:`,
      ...Object.entries(summary.byCustomer).map(([c, s]) =>
        `  - ${c}: ${this._formatINR(s.totalAmount)} (Paid: ${this._formatINR(s.paid)}, Pending: ${this._formatINR(s.pending)})`
      ),
      ``,
      `By Item:`,
      ...Object.entries(summary.byItem).map(([it, s]) =>
        `  - ${it}: ${s.totalQty} pcs = ${this._formatINR(s.totalAmount)}`
      ),
      ``,
      `Note: Excel file (${filename}) has been downloaded to your device — please attach it to this email.`
    ];
    return lines.join('\n');
  }

  /**
   * downloadExcel: Download the Excel blob to the device.
   * Returns the filename used.
   */
  downloadExcel(blob, soldByName) {
    const filename = this._getReportFilename(soldByName);
    if (typeof document !== 'undefined' && blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    }
    return filename;
  }

  /**
   * sendViaWhatsApp: Download Excel first, then open WhatsApp with a summary note.
   */
  sendViaWhatsApp(blob, phone, sales, soldByName) {
    const filename = this.downloadExcel(blob, soldByName);
    const note = this._buildWhatsAppNote(sales, soldByName);
    const digits = String(phone || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    if (waPhone && typeof window !== 'undefined') {
      window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(note)}`, '_blank');
    }
    return filename;
  }

  /**
   * sendViaEmail: Download Excel first, then open mailto with prefilled subject/body.
   */
  sendViaEmail(blob, email, sales, soldByName) {
    const filename = this.downloadExcel(blob, soldByName);
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const subject = encodeURIComponent(`Sales Report — ${soldByName || 'Salesperson'} — ${dateStr}`);
    const body = encodeURIComponent(this._buildEmailBody(sales, soldByName));
    if (email && typeof window !== 'undefined') {
      window.open(`mailto:${encodeURIComponent(email)}?subject=${subject}&body=${body}`, '_blank');
    }
    return filename;
  }

  // Legacy sendReport kept for compatibility
  async sendReport(blob, ownerConfig, sales = [], soldByName = '') {
    const config = ownerConfig || {};
    const name = soldByName || (config.soldBy) || 'Report';
    this.downloadExcel(blob, name);
    return { filename: this._getReportFilename(name), sentAt: new Date().toISOString() };
  }
}

if (typeof window !== 'undefined') {
  window.SpeakDataReport = SpeakDataReport;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SpeakDataReport;
}
