import { useState, useEffect } from 'react';
import api from '../../services/api';
import DocumentTable from '../../components/documents/DocumentTable';
import DocumentUploadModal from '../../components/documents/DocumentUploadModal';
import DocumentFilterBar from '../../components/documents/DocumentFilterBar';
import { Upload, ShieldCheck, FileCheck } from 'lucide-react';

const MyDocuments = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        category: ''
    });

    const categories = ['Policy', 'OfferLetter', 'Payslip', 'Appraisal', 'EmployeeDoc'];

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const res = await api.get('/documents');
            setDocuments(res.data || []);
        } catch (error) {
            console.error('Error fetching my documents:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const filteredDocs = (documents || []).filter(doc =>
        (doc?.title?.toLowerCase().includes(filters.search.toLowerCase())) &&
        (!filters.category || doc.category === filters.category)
    );

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-[var(--color-primary)] to-indigo-600 p-8 rounded-[32px] text-white shadow-xl shadow-[var(--color-primary)]/20 relative overflow-hidden">
                <div className="relative z-10">
                    <h1 className="text-3xl font-black tracking-tight">Personal Drive</h1>
                    <p className="text-white/80 font-medium mt-2">Access your payslips, offer letters, and manage personal records securely.</p>

                    <div className="flex flex-wrap gap-4 mt-6">
                        <button
                            onClick={() => setIsUploadOpen(true)}
                            className="bg-white text-[var(--color-primary)] px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-slate-50 transition-all flex items-center gap-2"
                        >
                            <Upload className="w-5 h-5" />
                            Upload Personal File
                        </button>
                    </div>
                </div>

                {/* Decorative icons */}
                <ShieldCheck className="absolute -right-4 -bottom-4 w-40 h-40 text-white/10" />
                <FileCheck className="absolute right-32 top-0 w-24 h-24 text-white/5" />
            </div>

            <DocumentFilterBar
                filters={filters}
                setFilters={setFilters}
                categories={categories}
            />

            <div className="min-h-[400px]">
                {loading ? (
                    <div className="flex items-center justify-center p-20 text-slate-400">
                        <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : (
                    <DocumentTable
                        documents={filteredDocs}
                        onRefresh={fetchDocuments}
                        isAdmin={false}
                    />
                )}
            </div>

            <DocumentUploadModal
                isOpen={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                onRefresh={fetchDocuments}
                isAdmin={false}
            />
        </div>
    );
};

export default MyDocuments;
