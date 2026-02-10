import { useState, useEffect } from 'react';
import api from '../../services/api';
import DocumentTable from '../../components/documents/DocumentTable';
import DocumentUploadModal from '../../components/documents/DocumentUploadModal';
import DocumentFilterBar from '../../components/documents/DocumentFilterBar';
import { FilePlus, LayoutGrid, List } from 'lucide-react';

const DocumentsDashboard = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        category: ''
    });

    const categories = ['Policy', 'OfferLetter', 'Payslip', 'Appraisal', 'EmployeeDoc', 'HRDoc'];

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const res = await api.get('/documents', {
                params: {
                    category: filters.category
                }
            });
            setDocuments(res.data || []);
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, [filters.category]);

    const filteredDocs = (documents || []).filter(doc =>
        doc?.title?.toLowerCase().includes(filters.search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-sm border border-slate-100 dark:border-slate-700">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Document Repository</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">Manage company policies and employee records</p>
                </div>
                <button
                    onClick={() => setIsUploadOpen(true)}
                    className="flex items-center gap-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white px-5 py-3 rounded-2xl font-bold shadow-lg shadow-[var(--color-primary)]/25 transition-all active:scale-[0.98]"
                >
                    <FilePlus className="w-5 h-5" />
                    Upload File
                </button>
            </div>

            <DocumentFilterBar
                filters={filters}
                setFilters={setFilters}
                categories={categories}
            />

            <div className="min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center p-20">
                        <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <DocumentTable
                        documents={filteredDocs}
                        onRefresh={fetchDocuments}
                        isAdmin={true}
                    />
                )}
            </div>

            <DocumentUploadModal
                isOpen={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                onRefresh={fetchDocuments}
                isAdmin={true}
            />
        </div>
    );
};

export default DocumentsDashboard;
