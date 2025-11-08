import { useState } from 'react';
import { Button } from '../ui/button';
import api from '../../services/api';

export default function ExportButtons() {
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExportCSV = async () => {
    try {
      setExporting('csv');
      const response = await api.get('/export/csv', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'resumes.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      alert('Failed to export CSV: ' + (error.message || 'Unknown error'));
    } finally {
      setExporting(null);
    }
  };

  const handleExportExcel = async () => {
    try {
      setExporting('excel');
      const response = await api.get('/export/excel', {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'resumes.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      alert('Failed to export Excel: ' + (error.message || 'Unknown error'));
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex gap-2">
      <Button
        onClick={handleExportCSV}
        disabled={exporting !== null}
        variant="outline"
      >
        {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
      </Button>
      <Button
        onClick={handleExportExcel}
        disabled={exporting !== null}
        variant="outline"
      >
        {exporting === 'excel' ? 'Exporting...' : 'Export Excel'}
      </Button>
    </div>
  );
}

