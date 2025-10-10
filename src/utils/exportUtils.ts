import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// Extend jsPDF type to include autoTable
declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

// Ensure autoTable is available
const ensureAutoTable = (doc: jsPDF) => {
  if (!(doc as any).autoTable) {
    console.warn('autoTable plugin not loaded, using fallback table generation');
    return false;
  }
  return true;
};

export interface ExportData {
  title: string;
  headers: string[];
  rows: any[][];
  filename: string;
}

export const exportToPDF = (data: ExportData) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(16);
  doc.text(data.title, 14, 22);
  
  // Add date
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
  
  // Add table
  (doc as any).autoTable({
    head: [data.headers],
    body: data.rows,
    startY: 40,
    styles: {
      fontSize: 8,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [41, 128, 185], // Horizop blue
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
  });
  
  doc.save(`${data.filename}.pdf`);
};

export const exportToExcel = (data: ExportData) => {
  const worksheet = XLSX.utils.aoa_to_sheet([
    [data.title],
    [`Generated on: ${new Date().toLocaleDateString()}`],
    [], // Empty row
    data.headers,
    ...data.rows
  ]);
  
  // Set column widths
  const colWidths = data.headers.map(() => ({ wch: 20 }));
  worksheet['!cols'] = colWidths;
  
  // Style the title row
  const titleRange = XLSX.utils.decode_range(worksheet['!ref'] || 'A1');
  if (titleRange.s.r === 0) {
    worksheet['A1'].s = { font: { bold: true, size: 16 } };
  }
  
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data');
  
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  
  saveAs(blob, `${data.filename}.xlsx`);
};

// Simple CSV export utility
export const exportToCSV = (data: ExportData) => {
  const escape = (value: any) => {
    const str = value === null || value === undefined ? '' : String(value);
    if (/[",\n]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  };
  const headerLine = data.headers.map(escape).join(',');
  const rowLines = data.rows.map(row => row.map(escape).join(',')).join('\n');
  const csvContent = headerLine + '\n' + rowLines;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, `${data.filename}.csv`);
};

export const exportProductComparisonPDF = (products: any[], features: string[]) => {
  const doc = new jsPDF();
  
  // Add title
  doc.setFontSize(16);
  doc.text('Product Comparison Report', 14, 22);
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);
  
  let yPosition = 50;
  
  // Add product details
  products.forEach((product, index) => {
    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`${index + 1}. ${product.name}`, 14, yPosition);
    yPosition += 8;
    
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Price: $${product.price?.toFixed(2) || 'N/A'}`, 14, yPosition);
    yPosition += 6;
    
    doc.text(`Type: ${product.productType || 'N/A'}`, 14, yPosition);
    yPosition += 6;
    
    doc.text(`Description: ${product.description || 'N/A'}`, 14, yPosition);
    yPosition += 6;
    
    // Add features
    if (product.features && product.features.length > 0) {
      doc.text('Features:', 14, yPosition);
      yPosition += 6;
      product.features.forEach((feature: string) => {
        doc.text(`• ${feature}`, 20, yPosition);
        yPosition += 5;
      });
    }
    
    yPosition += 10;
  });
  
  // Add comparison table
  if (features.length > 0) {
    doc.addPage();
    doc.setFontSize(14);
    doc.text('Feature Comparison', 14, 22);
    
    const tableData = features.map(feature => {
      const row = [feature];
      products.forEach(product => {
        row.push(product.features?.includes(feature) ? '✓' : '✗');
      });
      return row;
    });
    
    (doc as any).autoTable({
      head: [['Feature', ...products.map(p => p.name)]],
      body: tableData,
      startY: 30,
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold',
      },
    });
  }
  
  doc.save('product-comparison.pdf');
};

export const exportInvoicePDF = (invoiceData: any) => {
  const doc = new jsPDF();
  
  // Add company header
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('Horizop Energy', 14, 22);
  
  doc.setFontSize(12);
  doc.setFont(undefined, 'normal');
  doc.text('EV Charging Solutions', 14, 30);
  doc.text('123 Energy Street, Tech City, TC 12345', 14, 36);
  doc.text('Phone: (555) 123-4567 | Email: info@horizopenergy.com', 14, 42);
  
  // Add invoice title
  doc.setFontSize(16);
  doc.setFont(undefined, 'bold');
  doc.text('INVOICE', 14, 60);
  
  // Add invoice details
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text(`Invoice #: ${invoiceData.orderNumber}`, 14, 75);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 82);
  doc.text(`Customer: ${invoiceData.customerName || 'N/A'}`, 14, 89);
  
  // Check if autoTable is available
  if (ensureAutoTable(doc)) {
    // Add items table using autoTable
    const tableData = invoiceData.items?.map((item: any) => [
      item.name || 'Product',
      item.quantity || 1,
      `$${item.price?.toFixed(2) || '0.00'}`,
      `$${((item.quantity || 1) * (item.price || 0)).toFixed(2)}`
    ]) || [];
    
    (doc as any).autoTable({
      head: [['Item', 'Qty', 'Price', 'Total']],
      body: tableData,
      startY: 100,
      styles: {
        fontSize: 10,
        cellPadding: 4,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: 'bold',
      },
    });
    
    // Add totals
    const finalY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFontSize(12);
    doc.text(`Subtotal: $${invoiceData.subtotal?.toFixed(2) || '0.00'}`, 120, finalY);
    doc.text(`Shipping: $${invoiceData.shipping?.toFixed(2) || '0.00'}`, 120, finalY + 8);
    doc.setFont(undefined, 'bold');
    doc.text(`Total: $${invoiceData.finalTotal?.toFixed(2) || '0.00'}`, 120, finalY + 16);
  } else {
    // Fallback: simple text-based table
    let yPosition = 100;
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Item', 14, yPosition);
    doc.text('Qty', 80, yPosition);
    doc.text('Price', 100, yPosition);
    doc.text('Total', 140, yPosition);
    
    yPosition += 10;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
    
    // Add items
    invoiceData.items?.forEach((item: any) => {
      doc.text(item.name || 'Product', 14, yPosition);
      doc.text((item.quantity || 1).toString(), 80, yPosition);
      doc.text(`$${item.price?.toFixed(2) || '0.00'}`, 100, yPosition);
      doc.text(`$${((item.quantity || 1) * (item.price || 0)).toFixed(2)}`, 140, yPosition);
      yPosition += 8;
    });
    
    // Add totals
    yPosition += 10;
    doc.setFontSize(12);
    doc.text(`Subtotal: $${invoiceData.subtotal?.toFixed(2) || '0.00'}`, 120, yPosition);
    doc.text(`Shipping: $${invoiceData.shipping?.toFixed(2) || '0.00'}`, 120, yPosition + 8);
    doc.setFont(undefined, 'bold');
    doc.text(`Total: $${invoiceData.finalTotal?.toFixed(2) || '0.00'}`, 120, yPosition + 16);
  }
  
  doc.save(`invoice-${invoiceData.orderNumber}.pdf`);
};

// Export Dashboard Report to PDF
export const exportDashboardReportPDF = (reportData: {
  title: string;
  metrics: Array<{ label: string; value: string | number; change?: number }>;
  charts: Array<{ title: string; type: string; data: any }>;
  generatedAt: string;
}) => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(18);
  doc.setTextColor(33);
  doc.text(reportData.title, 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Generated on: ${reportData.generatedAt}`, 14, 30);
  doc.line(14, 34, 196, 34);
  
  let y = 40;
  doc.setFontSize(12);
  doc.setTextColor(33);
  doc.text('Key Metrics', 14, y);
  y += 10;

  doc.setFontSize(10);
  reportData.metrics.forEach((metric, index) => {
    const x = 14 + (index % 2) * 90;
    const row = Math.floor(index / 2);
    const currentY = y + (row * 15);

    doc.text(`${metric.label}:`, x, currentY);
    doc.setFont('helvetica', 'bold');
    doc.text(String(metric.value), x + 50, currentY);
    doc.setFont('helvetica', 'normal');
    
    if (metric.change !== undefined) {
      const changeText = metric.change >= 0 ? `+${metric.change}%` : `${metric.change}%`;
      const changeColor = metric.change >= 0 ? [0, 150, 0] : [200, 0, 0];
      doc.setTextColor(changeColor[0], changeColor[1], changeColor[2]);
      doc.text(changeText, x + 80, currentY);
      doc.setTextColor(0);
    }
  });

  y += Math.ceil(reportData.metrics.length / 2) * 15 + 20;

  // Charts section
  doc.setFontSize(12);
  doc.setTextColor(33);
  doc.text('Data Visualizations', 14, y);
  y += 10;

  doc.setFontSize(10);
  doc.setTextColor(100);
  reportData.charts.forEach((chart, index) => {
    doc.text(`${index + 1}. ${chart.title} (${chart.type})`, 14, y);
    y += 7;
  });

  doc.save(`${reportData.title.toLowerCase().replace(/\s+/g, '-')}-report.pdf`);
};

// Export Partner Performance Report
export const exportPartnerPerformancePDF = (partnerData: {
  partnerName: string;
  period: string;
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    averageRating: number;
    conversionRate: number;
    topServices: Array<{ name: string; revenue: number }>;
  };
  generatedAt: string;
}) => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(18);
  doc.setTextColor(33);
  doc.text(`${partnerData.partnerName} - Performance Report`, 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Period: ${partnerData.period}`, 14, 30);
  doc.text(`Generated: ${partnerData.generatedAt}`, 14, 37);
  doc.line(14, 41, 196, 41);
  
  let y = 50;
  doc.setFontSize(12);
  doc.setTextColor(33);
  doc.text('Performance Overview', 14, y);
  y += 10;

  const metrics = [
    { label: 'Total Revenue', value: `$${partnerData.metrics.totalRevenue.toLocaleString()}` },
    { label: 'Total Orders', value: partnerData.metrics.totalOrders.toString() },
    { label: 'Average Rating', value: partnerData.metrics.averageRating.toFixed(1) },
    { label: 'Conversion Rate', value: `${partnerData.metrics.conversionRate.toFixed(1)}%` }
  ];

  metrics.forEach((metric, index) => {
    const x = 14 + (index % 2) * 90;
    const row = Math.floor(index / 2);
    const currentY = y + (row * 15);

    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text(`${metric.label}:`, x, currentY);
    doc.setFont('helvetica', 'bold');
    doc.text(metric.value, x + 50, currentY);
    doc.setFont('helvetica', 'normal');
  });

  y += Math.ceil(metrics.length / 2) * 15 + 20;

  // Top services table
  doc.setFontSize(12);
  doc.setTextColor(33);
  doc.text('Top Performing Services', 14, y);
  y += 10;

  const servicesTableColumn = ['Service', 'Revenue'];
  const servicesTableRows = partnerData.metrics.topServices.map(service => [
    service.name,
    `$${service.revenue.toLocaleString()}`
  ]);

  (doc as any).autoTable({
    head: [servicesTableColumn],
    body: servicesTableRows,
    startY: y,
    theme: 'grid',
    styles: { fontSize: 10, cellPadding: 3 },
    headStyles: { fillColor: [230, 230, 230] },
    margin: { left: 14, right: 14 }
  });

  doc.save(`${partnerData.partnerName.toLowerCase().replace(/\s+/g, '-')}-performance.pdf`);
};

// Export User Analytics Report
export const exportUserAnalyticsPDF = (analyticsData: {
  period: string;
  totalUsers: number;
  newUsers: number;
  activeUsers: number;
  userGrowth: Array<{ month: string; count: number }>;
  userRoles: Array<{ role: string; count: number }>;
  generatedAt: string;
}) => {
  const doc = new jsPDF();
  
  // Add header
  doc.setFontSize(18);
  doc.setTextColor(33);
  doc.text('User Analytics Report', 14, 22);
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(`Period: ${analyticsData.period}`, 14, 30);
  doc.text(`Generated: ${analyticsData.generatedAt}`, 14, 37);
  doc.line(14, 41, 196, 41);
  
  let y = 50;
  doc.setFontSize(12);
  doc.setTextColor(33);
  doc.text('Key Metrics', 14, y);
  y += 10;

  const metrics = [
    { label: 'Total Users', value: analyticsData.totalUsers.toLocaleString() },
    { label: 'New Users', value: analyticsData.newUsers.toLocaleString() },
    { label: 'Active Users', value: analyticsData.activeUsers.toLocaleString() }
  ];

  metrics.forEach((metric, index) => {
    const x = 14 + (index % 3) * 60;
    const row = Math.floor(index / 3);
    const currentY = y + (row * 15);

    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.text(`${metric.label}:`, x, currentY);
    doc.setFont('helvetica', 'bold');
    doc.text(metric.value, x + 40, currentY);
    doc.setFont('helvetica', 'normal');
  });

  y += Math.ceil(metrics.length / 3) * 15 + 20;

  // User roles breakdown
  doc.setFontSize(12);
  doc.setTextColor(33);
  doc.text('User Roles Distribution', 14, y);
  y += 10;

  const rolesTableColumn = ['Role', 'Count', 'Percentage'];
  const totalUsers = analyticsData.userRoles.reduce((sum, role) => sum + role.count, 0);
  const rolesTableRows = analyticsData.userRoles.map(role => [
    role.role,
    role.count.toString(),
    `${((role.count / totalUsers) * 100).toFixed(1)}%`
  ]);

  (doc as any).autoTable({
    head: [rolesTableColumn],
    body: rolesTableRows,
    startY: y,
    theme: 'grid',
    styles: { fontSize: 10, cellPadding: 3 },
    headStyles: { fillColor: [230, 230, 230] },
    margin: { left: 14, right: 14 }
  });

  doc.save('user-analytics-report.pdf');
};
