import React, { useState } from 'react';
import { Download } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const ExportButton = ({ type, month, year, departmentId, format = 'CSV' }) => {
    const [loading, setLoading] = useState(false);

    const handleExport = async () => {
        try {
            setLoading(true);
            const response = await api.get('/reports/export', {
                params: { type, month, year, departmentId, format },
                responseType: 'blob' // Important for file download
            });

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${type}_Report_${month}_${year}.${format.toLowerCase()}`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success('Report exported successfully');
        } catch (error) {
            console.error('Export failed:', error);
            toast.error('Failed to export report');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleExport}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
            <Download className="w-4 h-4" />
            {loading ? 'Exporting...' : `Export ${format}`}
        </button>
    );
};

export default ExportButton;
