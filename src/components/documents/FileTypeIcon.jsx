import { FileText, Image as ImageIcon, File, FileArchive } from 'lucide-react';

const FileTypeIcon = ({ mimeType, className = "w-5 h-5" }) => {
    if (!mimeType) return <File className={className} />;

    if (mimeType.includes('pdf')) {
        return <FileText className={`${className} text-red-500`} />;
    }
    if (mimeType.includes('image')) {
        return <ImageIcon className={`${className} text-blue-500`} />;
    }
    if (mimeType.includes('zip') || mimeType.includes('tar') || mimeType.includes('rar')) {
        return <FileArchive className={`${className} text-yellow-600`} />;
    }
    if (mimeType.includes('word') || mimeType.includes('officedocument.wordprocessingml')) {
        return <FileText className={`${className} text-indigo-600`} />;
    }

    return <File className={className} />;
};

export default FileTypeIcon;
