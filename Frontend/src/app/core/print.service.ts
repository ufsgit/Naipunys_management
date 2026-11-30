import { Injectable } from '@angular/core';

export interface CourseReceiptPrintData {
  companyName?: string;
  branchAddress?: string;
  phone?: string;
  email?: string;
  gstin?: string;
  invoiceNumber: string;
  date: string;
  studentName: string;
  courseName: string;
  amount: number;
  paymentMode?: string;
  balanceFee?: number;
  receivedBy?: string;
}

export interface PaymentVoucherPrintData {
  companyName?: string;
  branchAddress?: string;
  phone?: string;
  email?: string;
  voucherNo: string;
  date: string;
  paidTo: string;
  amount: number;
  particulars: string;
  preparedBy?: string;
}

export interface GeneralReceiptPrintData {
  companyName?: string;
  branchAddress?: string;
  phone?: string;
  email?: string;
  receiptNumber: string;
  date: string;
  receivedFrom: string;
  particulars: string;
  amount: number;
  receivedBy?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PrintService {
  /**
   * Convert a number to English Words matching standard billing style
   */
  numberToWords(amount: number): string {
    if (!amount || amount === 0) return 'Rupees Zero only';

    const ones = [
      '', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
      'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
      'seventeen', 'eighteen', 'nineteen'
    ];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    const convertGroup = (n: number): string => {
      let s = '';
      if (n >= 100) {
        s += ones[Math.floor(n / 100)] + ' Hundreds ';
        n %= 100;
      }
      if (n >= 20) {
        s += tens[Math.floor(n / 10)] + ' ';
        n %= 10;
      }
      if (n > 0) {
        s += ones[n] + ' ';
      }
      return s.trim();
    };

    let num = Math.floor(amount);
    const crore = Math.floor(num / 10000000);
    num %= 10000000;
    const lakh = Math.floor(num / 100000);
    num %= 100000;
    const thousand = Math.floor(num / 1000);
    num %= 1000;
    const remainder = num;

    const parts: string[] = [];
    if (crore > 0) parts.push(convertGroup(crore) + ' Crores');
    if (lakh > 0) parts.push(convertGroup(lakh) + ' Lakhs');
    if (thousand > 0) parts.push(convertGroup(thousand) + ' Thousands');
    if (remainder > 0) parts.push(convertGroup(remainder));

    const words = parts.join(' ').replace(/\s+/g, ' ').trim();
    return 'Rupees ' + (words || 'Zero') + ' only';
  }

  /**
   * Print Course Receipt (INVOICE) matching Image 1 exactly.
   * Prints two identical slips on an A4 page (Student copy & Office copy).
   */
  printCourseReceipt(data: CourseReceiptPrintData): void {
    const company = data.companyName || 'Naipunya International';
    const address = data.branchAddress || "Major Archbishop's House.,Broadway";
    const phone = data.phone || '+91 4842381948';
    const email = data.email || 'study@naipunnyaint.com';
    const gstin = data.gstin || '32AAATN4410D1ZB';

    const amt = Number(data.amount) || 0;
    // 18% inclusive GST calculation: Taxable = amt / 1.18
    const taxable = amt > 0 ? (amt / 1.18) : 0;
    const gstTotal = amt - taxable;
    const sgst = gstTotal / 2;
    const cgst = gstTotal / 2;

    const mode = (data.paymentMode || 'CASH').toUpperCase();
    const modeText = mode.startsWith('BY ') ? mode : `BY ${mode}`;
    const amountInWords = this.numberToWords(amt);
    const receivedBy = data.receivedBy || 'DIRECTOR';
    const balanceFee = data.balanceFee !== undefined ? data.balanceFee : 0;

    const slipHtml = `
      <div class="receipt-slip">
        <div class="header-center">
          <div class="company-name">${company}</div>
          <div class="company-sub">${address}</div>
          <div class="company-sub">${phone},${email},</div>
          <div class="company-gstin">GSTIN : ${gstin}</div>
          <div class="invoice-title">INVOICE</div>
        </div>

        <div class="meta-row">
          <div class="meta-left">
            <div><strong>Invoice Number ${data.invoiceNumber || ''}</strong></div>
            <div style="margin-top: 4px;">From : ${data.studentName || ''}</div>
          </div>
          <div class="meta-right">
            <div><strong>Date ${data.date || ''}</strong></div>
          </div>
        </div>

        <table class="particulars-table">
          <thead>
            <tr>
              <th class="th-particular">Particular</th>
              <th class="th-amount">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${data.courseName || ''}</td>
              <td class="text-right">${taxable > 0 ? taxable.toFixed(2) : ''}</td>
            </tr>
            <tr>
              <td>SGST 9 %</td>
              <td class="text-right">${sgst > 0 ? sgst.toFixed(2) : ''}</td>
            </tr>
            <tr>
              <td>CGST 9 %</td>
              <td class="text-right">${cgst > 0 ? cgst.toFixed(2) : ''}</td>
            </tr>
            <tr>
              <td style="padding-top: 12px; padding-bottom: 8px;">${modeText}</td>
              <td></td>
            </tr>
            <tr class="total-row">
              <td></td>
              <td class="text-right font-bold" style="padding-top: 8px;">Rs ${amt % 1 === 0 ? amt : amt.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer-section">
          <div class="footer-left">
            <div>${amountInWords}</div>
            <div class="note-text">(Fees once paid will not be refunded)</div>
            <div class="balance-text">Balance Fee: ${balanceFee}</div>
          </div>
          <div class="footer-center">
            Amount received by ${receivedBy}
          </div>
          <div class="footer-right">
            <strong>Accountant</strong>
          </div>
        </div>
      </div>
    `;

    const fullHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice - ${data.invoiceNumber || ''}</title>
        <meta charset="utf-8">
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm 18mm;
          }
          body {
            margin: 0;
            padding: 0;
            font-family: "Times New Roman", Times, Georgia, serif;
            color: #000000;
            background: #ffffff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print-bar {
            background: #f1f5f9;
            padding: 10px 20px;
            text-align: right;
            border-bottom: 1px solid #cbd5e1;
            margin-bottom: 15px;
          }
          .btn-print {
            background-color: #005696;
            color: #ffffff;
            border: none;
            padding: 8px 20px;
            font-size: 14px;
            font-weight: 600;
            border-radius: 4px;
            cursor: pointer;
            margin-left: 10px;
          }
          @media print {
            .no-print-bar { display: none !important; }
          }
          .receipt-slip {
            width: 100%;
            box-sizing: border-box;
            padding: 10px 0;
          }
          .header-center {
            text-align: center;
            margin-bottom: 18px;
          }
          .company-name {
            font-size: 15pt;
            font-weight: bold;
            letter-spacing: 0.3px;
          }
          .company-sub {
            font-size: 11pt;
            margin-top: 1px;
          }
          .company-gstin {
            font-size: 11pt;
            font-weight: bold;
            margin-top: 2px;
          }
          .invoice-title {
            font-size: 12.5pt;
            font-weight: bold;
            letter-spacing: 1px;
            margin-top: 10px;
          }
          .meta-row {
            display: flex;
            justify-content: space-between;
            font-size: 11.5pt;
            margin-bottom: 10px;
          }
          .particulars-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11pt;
            margin-bottom: 15px;
          }
          .particulars-table th {
            background-color: #b8b8b8 !important;
            color: #000000;
            font-weight: normal;
            padding: 4px 6px;
            border: none;
          }
          .th-particular {
            text-align: left;
            width: 75%;
          }
          .th-amount {
            text-align: right;
            width: 25%;
          }
          .particulars-table td {
            padding: 2.5px 6px;
          }
          .text-right {
            text-align: right;
          }
          .font-bold {
            font-weight: bold;
          }
          .total-row td {
            font-size: 11.5pt;
          }
          .footer-section {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            font-size: 11pt;
            margin-top: 15px;
            padding-top: 5px;
          }
          .footer-left {
            width: 48%;
          }
          .note-text {
            font-size: 10pt;
            margin-top: 3px;
          }
          .balance-text {
            margin-top: 3px;
          }
          .footer-center {
            text-align: center;
            font-size: 10.5pt;
            margin-bottom: 0px;
          }
          .footer-right {
            text-align: right;
            width: 25%;
          }
          .slip-divider {
            border-bottom: 1px dashed #777777;
            margin: 32px 0 28px 0;
          }
        </style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="btn-print" onclick="window.print()">PRINT / SAVE AS PDF</button>
          <button class="btn-print" style="background-color: #64748b;" onclick="window.close()">CLOSE</button>
        </div>

        <!-- Slip 1: Original / Student Copy -->
        ${slipHtml}

        <!-- Divider line -->
        <div class="slip-divider"></div>

        <!-- Slip 2: Office Copy -->
        ${slipHtml}

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    this.openPrintWindow(fullHtml, `Invoice_${data.invoiceNumber || 'receipt'}`);
  }

  /**
   * Print Payment Voucher matching Image 2 exactly.
   */
  printPaymentVoucher(data: PaymentVoucherPrintData): void {
    const company = data.companyName || 'Naipunya International';
    const address = data.branchAddress || "Opp.Bharat Matha College.,Kollamkudymughal Road,";
    const phone = data.phone || '+91 9544919133';
    const email = data.email || 'apply.tkr@naipunnyaint.com';
    const amt = Number(data.amount) || 0;
    const amtStr = amt % 1 === 0 ? amt.toString() : amt.toFixed(2);
    const amountInWords = this.numberToWords(amt);
    const preparedBy = data.preparedBy || 'DIRECTOR';

    const fullHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Payment Voucher - ${data.voucherNo || ''}</title>
        <meta charset="utf-8">
        <style>
          @page {
            size: A4 portrait;
            margin: 15mm 20mm;
          }
          body {
            margin: 0;
            padding: 0;
            font-family: "Times New Roman", Times, Georgia, serif;
            color: #000000;
            background: #ffffff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print-bar {
            background: #f1f5f9;
            padding: 10px 20px;
            text-align: right;
            border-bottom: 1px solid #cbd5e1;
            margin-bottom: 15px;
          }
          .btn-print {
            background-color: #005696;
            color: #ffffff;
            border: none;
            padding: 8px 20px;
            font-size: 14px;
            font-weight: 600;
            border-radius: 4px;
            cursor: pointer;
            margin-left: 10px;
          }
          @media print {
            .no-print-bar { display: none !important; }
          }
          .voucher-container {
            width: 100%;
            max-width: 720px;
            margin: 0 auto;
          }
          .header-box {
            text-align: center;
            margin-bottom: 10px;
          }
          .company-name {
            font-size: 14pt;
            font-weight: bold;
          }
          .company-sub {
            font-size: 10.5pt;
            margin-top: 1px;
          }
          .sub-header-row {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            margin-top: 10px;
            margin-bottom: 6px;
            font-size: 11pt;
          }
          .voucher-heading {
            font-weight: bold;
            font-size: 11.5pt;
          }
          .voucher-meta {
            text-align: right;
            line-height: 1.4;
          }

          /* Voucher Grid Table matching screenshot */
          .voucher-table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid #888888;
            margin-bottom: 0px;
            font-size: 11pt;
          }
          .voucher-table th, .voucher-table td {
            border: 1px solid #888888;
            padding: 4px 8px;
          }
          .th-particulars {
            text-align: left;
            border-right: 1px solid #888888;
          }
          .th-rs {
            width: 75px;
            text-align: center;
          }
          .th-ps {
            width: 45px;
            text-align: center;
          }
          .blank-row td {
            height: 22px;
          }
          .total-cell {
            text-align: right;
            padding-right: 12px;
          }

          /* Details lines with dotted bottom border matching screenshot */
          .detail-line {
            border-bottom: 1px dotted #444444;
            padding: 6px 4px;
            font-size: 10.5pt;
          }
          .cheque-box-container {
            display: inline-flex;
            gap: 4px;
            vertical-align: middle;
            margin-left: 6px;
          }
          .cheque-box {
            width: 16px;
            height: 16px;
            border: 1px solid #666666;
            display: inline-block;
          }

          /* Signatures Row */
          .signatures-row {
            display: flex;
            justify-content: space-between;
            margin-top: 45px;
            font-size: 11pt;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="btn-print" onclick="window.print()">PRINT / SAVE AS PDF</button>
          <button class="btn-print" style="background-color: #64748b;" onclick="window.close()">CLOSE</button>
        </div>

        <div class="voucher-container">
          <div class="header-box">
            <div class="company-name">${company}</div>
            <div class="company-sub">${address}</div>
            <div class="company-sub">${phone},${email},</div>
          </div>

          <div class="sub-header-row">
            <div class="voucher-heading">PAYMENT VOUCHER</div>
            <div class="voucher-meta">
              <div><strong>Date : ${data.date || ''}</strong></div>
              <div><strong>No : ${data.voucherNo || ''}</strong></div>
            </div>
          </div>

          <table class="voucher-table">
            <thead>
              <tr>
                <th class="th-particulars"></th>
                <th class="th-rs">Rs</th>
                <th class="th-ps">Ps</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align: right; padding-right: 10px;">Ac Dr</td>
                <td style="text-align: center;">${amtStr}</td>
                <td></td>
              </tr>
              <tr class="blank-row">
                <td></td>
                <td></td>
                <td></td>
              </tr>
              <tr class="blank-row">
                <td></td>
                <td></td>
                <td></td>
              </tr>
              <tr>
                <td class="total-cell">Total</td>
                <td style="text-align: center;">${amtStr}</td>
                <td></td>
              </tr>
            </tbody>
          </table>

          <div class="detail-line">
            To CASH/BANK(Name the Bank) :${data.paidTo || ''}
          </div>
          <div class="detail-line">
            Rupees : ${amountInWords}
          </div>
          <div class="detail-line">
            Being : ${data.particulars || ''}
          </div>
          <div class="detail-line" style="border-bottom: 1px dotted #444444; padding-bottom: 8px;">
            Cheque/D D No :
            <div class="cheque-box-container">
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
              <span class="cheque-box"></span>
            </div>
          </div>

          <div class="signatures-row">
            <div>Prepared by ${preparedBy}</div>
            <div>Checked by</div>
            <div>Approved by</div>
            <div>Received Payment</div>
          </div>
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    this.openPrintWindow(fullHtml, `Payment_Voucher_${data.voucherNo || ''}`);
  }

  /**
   * Print General Receipt matching Image 3 exactly.
   * Prints two identical slips on an A4 page.
   */
  printGeneralReceipt(data: GeneralReceiptPrintData): void {
    const company = data.companyName || 'Naipunya International';
    const address = data.branchAddress || "Major Archbishop's House.,Broadway";
    const phone = data.phone || '+91 4842381948';
    const email = data.email || 'study@naipunnyaint.com';
    const amt = Number(data.amount) || 0;
    const amtStr = amt % 1 === 0 ? amt.toString() : amt.toFixed(2);
    const amountInWords = this.numberToWords(amt);
    const receivedBy = data.receivedBy || 'DIRECTOR';

    const slipHtml = `
      <div class="receipt-slip">
        <div class="header-center">
          <div class="company-name">${company}</div>
          <div class="company-sub">${address}</div>
          <div class="company-sub">${phone},${email},</div>
          <div class="receipt-title">RECEIPT</div>
        </div>

        <div class="meta-row">
          <div class="meta-left">
            <div><strong>Receipt Number ${data.receiptNumber || ''}</strong></div>
            <div style="margin-top: 4px;">From : ${data.receivedFrom || ''}</div>
          </div>
          <div class="meta-right">
            <div><strong>Date ${data.date || ''}</strong></div>
          </div>
        </div>

        <table class="particulars-table">
          <thead>
            <tr>
              <th class="th-particular">Particular</th>
              <th class="th-amount">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>${data.particulars || ''}</td>
              <td class="text-right">${amtStr}</td>
            </tr>
            <tr class="total-row">
              <td></td>
              <td class="text-right font-bold" style="padding-top: 14px;">Rs ${amtStr}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer-section">
          <div class="footer-left">
            <div>${amountInWords}</div>
          </div>
          <div class="footer-center">
            Amount received by ${receivedBy}
          </div>
          <div class="footer-right">
            <strong>Accountant</strong>
          </div>
        </div>
      </div>
    `;

    const fullHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - ${data.receiptNumber || ''}</title>
        <meta charset="utf-8">
        <style>
          @page {
            size: A4 portrait;
            margin: 12mm 18mm;
          }
          body {
            margin: 0;
            padding: 0;
            font-family: "Times New Roman", Times, Georgia, serif;
            color: #000000;
            background: #ffffff;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print-bar {
            background: #f1f5f9;
            padding: 10px 20px;
            text-align: right;
            border-bottom: 1px solid #cbd5e1;
            margin-bottom: 15px;
          }
          .btn-print {
            background-color: #005696;
            color: #ffffff;
            border: none;
            padding: 8px 20px;
            font-size: 14px;
            font-weight: 600;
            border-radius: 4px;
            cursor: pointer;
            margin-left: 10px;
          }
          @media print {
            .no-print-bar { display: none !important; }
          }
          .receipt-slip {
            width: 100%;
            box-sizing: border-box;
            padding: 12px 0;
          }
          .header-center {
            text-align: center;
            margin-bottom: 20px;
          }
          .company-name {
            font-size: 15pt;
            font-weight: bold;
          }
          .company-sub {
            font-size: 11pt;
            margin-top: 1px;
          }
          .receipt-title {
            font-size: 12.5pt;
            font-weight: bold;
            letter-spacing: 1px;
            margin-top: 14px;
          }
          .meta-row {
            display: flex;
            justify-content: space-between;
            font-size: 11.5pt;
            margin-bottom: 10px;
          }
          .particulars-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11pt;
            margin-bottom: 15px;
          }
          .particulars-table th {
            background-color: #b8b8b8 !important;
            color: #000000;
            font-weight: normal;
            padding: 4px 6px;
            border: none;
          }
          .th-particular {
            text-align: left;
            width: 75%;
          }
          .th-amount {
            text-align: right;
            width: 25%;
          }
          .particulars-table td {
            padding: 4px 6px;
          }
          .text-right {
            text-align: right;
          }
          .font-bold {
            font-weight: bold;
          }
          .total-row td {
            font-size: 11.5pt;
          }
          .footer-section {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            font-size: 11pt;
            margin-top: 25px;
            padding-top: 5px;
          }
          .footer-left {
            width: 48%;
          }
          .footer-center {
            text-align: center;
            font-size: 10.5pt;
          }
          .footer-right {
            text-align: right;
            width: 25%;
          }
          .slip-divider {
            border-bottom: 1px dashed #777777;
            margin: 40px 0 35px 0;
          }
        </style>
      </head>
      <body>
        <div class="no-print-bar">
          <button class="btn-print" onclick="window.print()">PRINT / SAVE AS PDF</button>
          <button class="btn-print" style="background-color: #64748b;" onclick="window.close()">CLOSE</button>
        </div>

        <!-- Slip 1: Original -->
        ${slipHtml}

        <!-- Divider line -->
        <div class="slip-divider"></div>

        <!-- Slip 2: Duplicate / Office Copy -->
        ${slipHtml}

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 300);
          };
        </script>
      </body>
      </html>
    `;

    this.openPrintWindow(fullHtml, `Receipt_${data.receiptNumber || ''}`);
  }

  private openPrintWindow(htmlContent: string, title: string): void {
    const printWindow = window.open('', '_blank', 'width=850,height=900,menubar=no,toolbar=no,location=no,status=no,titlebar=no');
    if (!printWindow) {
      alert('Please allow popups for this site to open the printable PDF document.');
      return;
    }
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
  }
}
