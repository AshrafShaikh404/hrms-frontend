import { Download, Trash2, Lock, Eye, File } from 'lucide-react';
import FileTypeIcon from './FileTypeIcon';
import api from '../../services/api';

const DocumentTable = ({ documents, onRefresh, isAdmin = false }) => {

    const handleDownload = async (doc) => {
        try {
            const response = await api.get(`/documents/${doc._id}/download`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', doc.originalFileName || doc.title);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Download failed:', error);
        }
    };


    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this document?')) return;
        try {
            await api.delete(`/documents/${id}`);
            onRefresh();
        } catch (error) {
            alert(error.response?.data?.message || 'Delete failed');
        }
    };

    const handleLock = async (id) => {
        try {
            await api.post(`/documents/${id}/lock`);
            onRefresh();
        } catch (error) {
            alert(error.response?.data?.message || 'Lock failed');
        }
    };

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700">
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Document Name</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Size</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                        {documents.length > 0 ? documents.map((doc) => (
                            <tr key={doc._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-lg group-hover:scale-110 transition-transform">
                                            <FileTypeIcon mimeType={doc.fileType} />
                                        </div>
                                        <div>
                                            <div className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[200px]" title={doc.title}>
                                                {doc.title}
                                            </div>
                                            <div className="text-[10px] text-slate-400 font-medium">
                                                By {doc.uploadedBy?.name || 'System'}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-md text-[10px] font-bold uppercase tracking-wider">
                                        {doc.category}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                                    {formatSize(doc.fileSize)}
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                                    {new Date(doc.createdAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4">
                                    {doc.isLocked ? (
                                        <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500 uppercase">
                                            <Lock className="w-3 h-3" /> Locked
                                        </span>
                                    ) : (
                                        <span className="text-[10px] font-bold text-green-500 uppercase italic">Active</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right space-x-2">
                                    <button
                                        onClick={() => handleDownload(doc)}
                                        className="p-2 text-slate-400 hover:text-[var(--color-primary)] hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all"
                                        title="Download"
                                    >
                                        <Download className="w-4 h-4" />
                                    </button>

                                    {doc.canPreview && (
                                        <button
                                            onClick={() => {
                                                const token = localStorage.getItem('token');
                                                window.open(`${api.defaults.baseURL}/documents/${doc._id}/download?inline=true&token=${token}`, '_blank');
                                            }}
                                            className="p-2 text-slate-400 hover:text-green-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all"
                                            title="Preview"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                    )}

                                    {isAdmin && !doc.isLocked && (
                                        <button
                                            onClick={() => handleLock(doc._id)}
                                            className="p-2 text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all"
                                            title="Lock Document"
                                        >
                                            <Lock className="w-4 h-4" />
                                        </button>
                                    )}

                                    {!doc.isSystemGenerated && !doc.isLocked && (
                                        <button
                                            onClick={() => handleDelete(doc._id)}
                                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center text-slate-400 bg-slate-50/20 dark:bg-slate-900/10">
                                    <div className="flex flex-col items-center gap-2">
                                        <File className="w-8 h-8 opacity-20" />
                                        <span className="text-sm font-medium">No documents found</span>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default DocumentTable;
