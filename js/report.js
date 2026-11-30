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

  _buildTabularTable(sales) {
    const list = Array.isArray(sales) ? sales : [];
    const fmtNum = (n) => Number(n || 0).toLocaleString('en-IN');
    const rawRows = list.map((s, idx) => ({
      no: String(s.serialNo ?? idx + 1),
      item: String(s.item || '-').trim() || '-',
      qty: String(s.quantity ?? 0),
      rate: fmtNum(s.pricePerUnit),
      total: fmtNum(s.total),
      cust: String(s.customer || 'Walk-in').trim() || 'Walk-in',
      st: s.paymentStatus === 'pending' ? 'Pend' : 'Paid'
    }));

    const colW = (key, label, minW, maxW) => {
      const longest = rawRows.reduce((m, r) => Math.max(m, r[key].length), label.length);
      return Math.min(maxW, Math.max(minW, longest));
    };

    const wNo = colW('no', '#', 1, 3);
    const wItem = colW('item', 'Item', 4, 12);
    const wQty = colW('qty', 'Qty', 3, 4);
    const wRate = colW('rate', 'Rate', 4, 7);
    const wTotal = colW('total', 'Total', 5, 8);
    const wCust = colW('cust', 'Cust', 4, 10);
    const wSt = 4;

    const padL = (str, len) => {
      const s = String(str ?? '');
      return s.length > len ? s.slice(0, Math.max(1, len - 1)) + '.' : s + ' '.repeat(len - s.length);
    };

    const padR = (str, len) => {
      const s = String(str ?? '');
      return s.length > len ? s.slice(0, Math.max(1, len - 1)) + '.' : ' '.repeat(len - s.length) + s;
    };

    const line = (r) =>
      `${padL(r.no, wNo)}|${padL(r.item, wItem)}|${padR(r.qty, wQty)}|${padR(r.rate, wRate)}|${padR(r.total, wTotal)}|${padL(r.cust, wCust)}|${padL(r.st, wSt)}`;

    const header = line({
      no: '#',
      item: 'Item',
      qty: 'Qty',
      rate: 'Rate',
      total: 'Total',
      cust: 'Cust',
      st: 'St'
    });
    const sep = '-'.repeat(header.length);
    const rows = rawRows.map(line);
    const summary = this.formatSummary(list);
    const footer = line({
      no: '',
      item: 'TOTAL',
      qty: '',
      rate: '',
      total: fmtNum(summary.grandTotal),
      cust: '',
      st: ''
    });

    return ['```', header, sep, ...rows, sep, footer, '```'].join('\n');
  }

  _buildWhatsAppNote(sales, soldByName) {
    const list = Array.isArray(sales) ? sales : [];
    const summary = this.formatSummary(list);
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
    const table = this._buildTabularTable(list);

    const lines = [
      `*Speak Data - Daily Sales Report*`,
      `Salesperson: *${soldByName || 'Unknown'}*`,
      `Date: *${dateStr}*`,
      ``,
      table,
      ``,
      `*Grand Total: Rs.${Number(summary.grandTotal || 0).toLocaleString('en-IN')}*`,
      `Paid: Rs.${Number(summary.totalPaid || 0).toLocaleString('en-IN')} | Pending: Rs.${Number(summary.totalPending || 0).toLocaleString('en-IN')}`,
      `Total Entries: ${summary.saleCount}`
    ];
    return lines.join('\n');
  }

  _buildEmailBody(sales, soldByName, attachmentFilename = '') {
    const list = Array.isArray(sales) ? sales : [];
    const summary = this.formatSummary(list);
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    const lines = [
      `Speak Data — Daily Sales Report`,
      `Salesperson: ${soldByName || 'Unknown'}`,
      `Date: ${dateStr}`,
      ``,
      `Grand Total: Rs.${Number(summary.grandTotal || 0).toLocaleString('en-IN')}`,
      `Paid: Rs.${Number(summary.totalPaid || 0).toLocaleString('en-IN')} | Pending: Rs.${Number(summary.totalPending || 0).toLocaleString('en-IN')}`,
      `Total Entries: ${summary.saleCount}`,
      ``,
      `Sales Table:`,
      this._buildTabularTable(list).replace(/```/g, '').trim(),
      ``,
      `By Customer:`,
      ...Object.entries(summary.byCustomer).map(([c, s]) =>
        `  - ${c}: Rs.${Number(s.totalAmount || 0).toLocaleString('en-IN')} (Paid: Rs.${Number(s.paid || 0).toLocaleString('en-IN')}, Pending: Rs.${Number(s.pending || 0).toLocaleString('en-IN')})`
      )
    ];
    if (attachmentFilename) {
      lines.push('', `Attached Excel: ${attachmentFilename}`);
    }
    return lines.join('\n');
  }

  _createExcelFile(blob, filename) {
    if (typeof File === 'undefined' || !blob) return null;
    const mime = blob.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    return new File([blob], filename, { type: mime });
  }

  _canNativeShareFile(file) {
    return Boolean(
      file &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    );
  }

  async _blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || '');
        const idx = res.indexOf(',');
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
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
   * sendViaWhatsApp:
   * Sends the sales report as a clean monospace text table via WhatsApp.
   * Uses the default WhatsApp number if configured, otherwise opens WhatsApp to pick a contact.
   * Does NOT download or save any Excel file.
   */
  async sendViaWhatsApp(_blob, phone, sales, soldByName) {
    const note = this._buildWhatsAppNote(sales, soldByName);
    const digits = String(phone || '').replace(/\D/g, '');
    const waPhone = digits.length === 10 ? `91${digits}` : digits;
    if (typeof window !== 'undefined') {
      const url = waPhone
        ? `https://wa.me/${waPhone}?text=${encodeURIComponent(note)}`
        : `https://wa.me/?text=${encodeURIComponent(note)}`;
      window.open(url, '_blank');
    }
    return { method: 'wa-link', phone: waPhone };
  }

  /**
   * sendViaEmail:
   * 1) If gmailScriptUrl is set + email is provided, sends the real .xlsx attachment via Google Apps Script.
   * 2) Otherwise opens the email client (mailto:) with the formatted text table (no Excel download).
   */
  async sendViaEmail(blob, email, sales, soldByName, gmailScriptUrl = '') {
    const filename = this._getReportFilename(soldByName);
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    const subjectText = `Sales Report - ${soldByName || 'Salesperson'} - ${dateStr}`;

    if (gmailScriptUrl && email && blob && typeof fetch === 'function') {
      try {
        const bodyWithAttachment = this._buildEmailBody(sales, soldByName, filename);
        const base64 = await this._blobToBase64(blob);
        await fetch(gmailScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            to: email,
            subject: subjectText,
            body: bodyWithAttachment,
            filename,
            xlsxBase64: base64
          })
        });
        return { method: 'apps-script', filename };
      } catch (_err) {
        // Fall through to mailto
      }
    }

    const bodyText = this._buildEmailBody(sales, soldByName);
    const subject = encodeURIComponent(subjectText);
    const body = encodeURIComponent(bodyText);
    const target = email ? encodeURIComponent(email) : '';

    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(bodyText).catch(() => {});
    }

    const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    if (typeof window !== 'undefined') {
      if (isMobile) {
        window.location.href = `mailto:${target}?subject=${subject}&body=${body}`;
        return { method: 'mailto', email: email || '' };
      }
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${target}&su=${subject}&body=${body}`;
      window.open(gmailUrl, '_blank');
      return { method: 'gmail-web', email: email || '' };
    }
    return { method: 'mailto', email: email || '' };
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
