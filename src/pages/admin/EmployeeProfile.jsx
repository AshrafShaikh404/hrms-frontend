import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import config from '../../config/env';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/common/ConfirmModal';

const EmployeeProfile = ({ overrideId }) => {
    const [showAvatarSelector, setShowAvatarSelector] = useState(false);

    const MALE_AVATARS = [
        "https://res.cloudinary.com/dhzn2zplr/image/upload/v1770317877/Avatar_3_zjmch8.png",
        "https://res.cloudinary.com/dhzn2zplr/image/upload/v1770317877/Avatar_6_j7wskf.png",
        "https://res.cloudinary.com/dhzn2zplr/image/upload/v1770317877/Avatar_5_itjqrz.png"
    ];

    const FEMALE_AVATARS = [
        "https://res.cloudinary.com/dhzn2zplr/image/upload/v1770317877/Avatar_1_to8180.png",
        "https://res.cloudinary.com/dhzn2zplr/image/upload/v1770317877/Avatar_4_nrihe0.png",
        "https://res.cloudinary.com/dhzn2zplr/image/upload/v1770317877/Avatar_2_bruopw.png"
    ];

    const { id: paramId } = useParams(); // For Admin/HR
    const id = overrideId || paramId;
    const { user } = useAuth(); // For Self
    const navigate = useNavigate();

    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);

    // Form state for edits
    const [editData, setEditData] = useState({});
    const [modalConfig, setModalConfig] = useState({ isOpen: false, type: 'danger', title: '', message: '', onConfirm: () => { } });

    const isSelf = !id || id === 'me';
    const canEditCore = user.role === 'admin';
    const canEditSalary = user.role === 'admin';
    const isHR = user.role === 'hr';

    const [files, setFiles] = useState({
        profilePhoto: null,
        resume: null,
        idProof: null,
        offerLetter: null
    });

    const [previews, setPreviews] = useState({
        profilePhoto: null
    });

    const [departments, setDepartments] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [managers, setManagers] = useState([]);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const endpoint = isSelf ? '/employees/me' : `/employees/${id}`;
                const res = await api.get(endpoint);
                if (res.success) {
                    setEmployee(res.data);
                    setEditData({
                        name: res.data.userId.name,
                        phone: res.data.personalInfo.phone,
                        address: res.data.personalInfo.address,
                        bio: res.data.personalInfo.bio || '', // About employee
                        salary: res.data.salaryInfo.basicSalary,
                        role: res.data.userId.role,
                        status: res.data.status,
                        gender: res.data.personalInfo.gender,
                        dob: res.data.personalInfo.dob,
                        maritalStatus: res.data.personalInfo.maritalStatus,
                        department: res.data.professionalInfo.department?._id,
                        designation: res.data.professionalInfo.designation?._id,
                        workMode: res.data.professionalInfo.workMode,
                        workLocation: res.data.professionalInfo.workLocation,
                        reportingManager: res.data.professionalInfo.reportingManager?._id,
                        isPFEligible: res.data.salaryInfo?.isPFEligible ?? true,
                        isESIEligible: res.data.salaryInfo?.isESIEligible ?? true,
                        joiningDate: res.data.professionalInfo.joiningDate,
                        employmentType: res.data.professionalInfo.employmentType,
                        profileImage: res.data.documents?.profilePhoto
                    });
                }
            } catch (err) {
                setError('Failed to load profile');
            } finally {
                setLoading(false);
            }
        };

        const fetchDropdowns = async () => {
            try {
                const [depts, desigs, emps] = await Promise.all([
                    api.get('/departments'),
                    api.get('/designations'),
                    api.get('/employees')
                ]);
                setDepartments(depts.data || []);
                setDesignations(desigs.data || []);
                setManagers(emps.data?.filter(e => e._id !== id) || []); // Don't list self as manager
            } catch (err) {
                console.error('Failed to load dropdown data');
            }
        };

        fetchProfile();
        if (canEditCore) fetchDropdowns();
    }, [id, isSelf, canEditCore]);

    const handleUpdate = async () => {
        try {
            setLoading(true);
            const data = new FormData();

            // Append explicit keys
            // Append explicit keys
            const allowedKeys = ['profileImage', 'phone', 'address', 'gender', 'dob', 'maritalStatus'];
            if (canEditCore) {
                allowedKeys.push('department', 'designation', 'reportingManager', 'workMode', 'workLocation', 'name', 'email');
            }
            if (canEditSalary) {
                allowedKeys.push('salary', 'allowances', 'deductions', 'isPFEligible', 'isESIEligible');
            }

            allowedKeys.forEach(key => {
                if (editData[key] !== undefined && editData[key] !== null) {
                    data.append(key, editData[key]);
                }
            });

            // Append files
            Object.keys(files).forEach(key => {
                if (files[key]) {
                    data.append(key, files[key]);
                }
            });

            const res = await api.put(`/employees/${employee._id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.success) {
                setIsEditing(false);
                setEmployee({ ...employee, ...res.data });
                toast.success('Profile updated successfully');
                // Removed reload to prevent refresh
                // window.location.reload();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Update failed');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const { name, files: selectedFiles } = e.target;
        const file = selectedFiles[0];
        setFiles(prev => ({ ...prev, [name]: file }));

        if (name === 'profilePhoto' && file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviews(prev => ({ ...prev, profilePhoto: reader.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleStatusUpdate = (newStatus) => {
        setModalConfig({
            isOpen: true,
            type: 'warning',
            title: 'Change System Status',
            message: `Are you sure you want to change the status for ${employee.userId?.name} to ${newStatus}?`,
            onConfirm: () => executeStatusUpdate(newStatus)
        });
    };

    const executeStatusUpdate = async (newStatus) => {
        try {
            setLoading(true);
            const res = await api.patch(`/employees/${employee._id}/status`, { status: newStatus });
            if (res.success) {
                toast.success(`Status updated to ${newStatus}`);
                setEmployee(prev => ({ ...prev, status: newStatus }));
                // Removed reload
                // window.location.reload();
            }
        } catch (err) {
            toast.error(err.response?.data?.message || 'Status update failed');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading...</div>;
    if (error) return <div className="p-10 text-red-500">{error}</div>;

    const TabButton = ({ name, label }) => (
        <button
            onClick={() => setActiveTab(name)}
            className={`px-6 py-4 text-sm font-bold uppercase tracking-widest border-b-2 transition-all ${activeTab === name ? 'border-primary text-primary dark:text-primary-light' : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
        >
            {label}
        </button>
    );


    return (
        <div className={`flex flex-col h-full bg-white dark:bg-slate-800 transition-colors ${id === 'me' || id === user._id ? '' : 'p-6 max-w-6xl mx-auto'}`}>
            {/* Header / Basic Info - Compact Design */}
            <div className="relative shrink-0">
                <div className="bg-gradient-to-r from-primary to-primary-dark h-40 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/10"></div>
                </div>

                <div className="flex flex-col items-start px-8 pb-6 -mt-20 relative z-10">
                    <div className="shrink-0 relative group">
                        <div className="w-40 h-40 rounded-full bg-white dark:bg-slate-900 p-2 shadow-2xl ring-4 ring-white/50 dark:ring-black/50 mb-6 transition-colors">
                            <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative border-4 border-slate-50 dark:border-slate-800 group transition-colors">
                                {previews.profilePhoto || employee.userId?.profileImage ? (
                                    <img
                                        className="w-full h-full object-cover"
                                        src={
                                            previews.profilePhoto ||
                                            (employee.userId.profileImage?.startsWith('http')
                                                ? `${employee.userId.profileImage}?t=${Date.now()}`
                                                : `${config.FILE_URL}/${employee.userId.profileImage}?t=${Date.now()}`)
                                        }
                                        alt="Profile"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = `https://ui-avatars.com/api/?name=${employee.userId.name}&background=random&size=256`;
                                        }}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 transition-colors">
                                        <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                        </svg>
                                    </div>
                                )}
                                {isEditing && (
                                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm rounded-2xl cursor-pointer" onClick={() => setShowAvatarSelector(true)}>
                                        <div className="text-[10px] font-bold text-white bg-white/20 px-2 py-1 rounded-lg hover:bg-white/30 backdrop-blur-md">
                                            Change
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                        <input type="file" id="profile-upload" name="profilePhoto" onChange={handleFileChange} className="hidden" accept="image/*" />

                        {/* Avatar Selector Modal */}
                        {showAvatarSelector && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setShowAvatarSelector(false)}>
                                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 w-full max-w-md animate-in zoom-in-95 duration-200 border border-transparent dark:border-slate-800 transition-colors" onClick={e => e.stopPropagation()}>
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-bold text-gray-800 dark:text-white">Choose Avatar</h3>
                                        <button onClick={() => setShowAvatarSelector(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                                            <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>

                                    <div className="mb-6 flex flex-col gap-3">
                                        <p className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest">Custom Photo</p>
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => {
                                                    document.getElementById('profile-upload').click();
                                                    setShowAvatarSelector(false);
                                                }}
                                                className="flex-1 py-3 px-4 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-xl flex items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 dark:hover:bg-primary/10 transition-all group"
                                            >
                                                <svg className="w-5 h-5 text-gray-400 dark:text-slate-500 group-hover:text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                                <span className="text-sm font-semibold text-gray-500 dark:text-slate-400 group-hover:text-primary">Upload New</span>
                                            </button>

                                            {(previews.profilePhoto || employee.userId?.profileImage) && (
                                                <button
                                                    onClick={() => {
                                                        setPreviews(prev => ({ ...prev, profilePhoto: null }));
                                                        setFiles(prev => ({ ...prev, profilePhoto: null }));
                                                        setEditData(prev => ({ ...prev, profileImage: 'REMOVE' }));
                                                        setShowAvatarSelector(false);
                                                    }}
                                                    className="flex-1 py-3 px-4 border-2 border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-900/20 text-red-500 dark:text-red-400 rounded-xl flex items-center justify-center gap-2 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all font-bold text-sm"
                                                >
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <p className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-3">Male Presets</p>
                                        <div className="grid grid-cols-4 gap-4">
                                            {MALE_AVATARS.map((avatar, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => {
                                                        setPreviews(prev => ({ ...prev, profilePhoto: avatar }));
                                                        setFiles(prev => ({ ...prev, profilePhoto: null })); // Clear file if any
                                                        // We need to store this URL to send it on save
                                                        setEditData(prev => ({ ...prev, profileImage: avatar }));
                                                        setShowAvatarSelector(false);
                                                    }}
                                                    className="aspect-square rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent hover:border-primary hover:scale-105 transition-all overflow-hidden"
                                                >
                                                    <img src={avatar} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-3">Female Presets</p>
                                        <div className="grid grid-cols-4 gap-4">
                                            {FEMALE_AVATARS.map((avatar, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => {
                                                        setPreviews(prev => ({ ...prev, profilePhoto: avatar }));
                                                        setFiles(prev => ({ ...prev, profilePhoto: null }));
                                                        setEditData(prev => ({ ...prev, profileImage: avatar }));
                                                        setShowAvatarSelector(false);
                                                    }}
                                                    className="aspect-square rounded-xl bg-slate-50 dark:bg-slate-800 border-2 border-transparent hover:border-primary hover:scale-105 transition-all overflow-hidden"
                                                >
                                                    <img src={avatar} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>


                    <div className="w-full flex flex-col md:flex-row justify-between items-end gap-6 border-b border-gray-100 dark:border-slate-700 pb-8 transition-colors">
                        <div>
                            <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{employee.userId?.name}</h1>
                            <div className="flex flex-wrap items-center gap-3 mt-2">
                                <span className="px-3 py-1 bg-primary/10 text-primary dark:text-primary-light text-sm font-bold rounded-lg border border-primary/20 transition-colors">
                                    {employee.professionalInfo?.designation?.name || 'Designation N/A'}
                                </span>
                                <span className="text-gray-300 dark:text-slate-700 transition-colors">|</span>
                                <span className="text-sm text-gray-500 dark:text-slate-400 font-medium tracking-wide font-mono transition-colors">
                                    {employee.employeeId}
                                </span>
                                <span className="text-gray-300 dark:text-slate-700 transition-colors">|</span>
                                <span className="text-sm text-gray-500 dark:text-slate-400 font-medium transition-colors">
                                    {employee.professionalInfo?.department?.name || 'Department N/A'}
                                </span>
                            </div>
                        </div>

                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:opacity-90 transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                Edit Profile
                            </button>
                        ) : (
                            <div className="flex gap-3">
                                <button onClick={() => setIsEditing(false)} className="px-5 py-2.5 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">Cancel</button>
                                <button onClick={handleUpdate} className="px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-xl shadow-lg shadow-primary/20 hover:opacity-90 transition-all">Save Changes</button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="px-8 mt-8 border-b border-gray-100 dark:border-slate-700 flex gap-8 overflow-x-auto scrollbar-hide transition-colors">
                {['profile', 'job', 'salary', 'docs'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-4 text-xs font-bold uppercase tracking-widest border-b-[3px] transition-all whitespace-nowrap ${activeTab === tab ? 'border-primary text-primary dark:text-primary-light' : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                            }`}
                    >
                        {tab === 'job' ? 'Job Information' : tab === 'docs' ? 'Documents' : tab === 'profile' ? 'Overview' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                ))}
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-900/50 p-8 custom-scrollbar">
                {activeTab === 'profile' && (
                    <div className="max-w-4xl space-y-10">
                        {/* Personal Details Section */}
                        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm transition-colors">
                            <h3 className="flex items-center gap-3 text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-8">
                                <span className="w-8 h-[2px] bg-slate-200 dark:bg-slate-700"></span>
                                Personal Details
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter">Phone</label>
                                    {isEditing ? (
                                        <input type="text" value={editData.phone} onChange={(e) => setEditData({ ...editData, phone: e.target.value })} className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors" />
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1">{employee.personalInfo?.phone || 'N/A'}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter">Email Address</label>
                                    <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 truncate transition-colors" title={employee.userId?.email}>{employee.userId?.email}</p>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter">Residential Address</label>
                                    {isEditing ? (
                                        <textarea value={editData.address} onChange={(e) => setEditData({ ...editData, address: e.target.value })} rows="3" className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors"></textarea>
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1">{employee.personalInfo?.address || 'N/A'}</p>
                                    )}
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter">About Employee</label>
                                    {isEditing ? (
                                        <>
                                            <textarea
                                                value={editData.bio || ''}
                                                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                                                rows="4"
                                                maxLength="500"
                                                className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors resize-none"
                                                placeholder="Brief professional summary, skills, or background..."
                                            ></textarea>
                                            <div className="text-xs text-gray-400 dark:text-slate-500 mt-1 text-right">{(editData.bio || '').length}/500 characters</div>
                                        </>
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1">{employee.personalInfo?.bio || 'No bio added yet'}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter">Gender</label>
                                    {isEditing ? (
                                        <select value={editData.gender} onChange={(e) => setEditData({ ...editData, gender: e.target.value })} className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors">
                                            <option value="">Select Gender</option>
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1">{employee.personalInfo?.gender || 'N/A'}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter">Date of Birth</label>
                                    {isEditing && user.role === 'admin' ? (
                                        <input type="date" value={editData.dob?.split('T')[0]} onChange={(e) => setEditData({ ...editData, dob: e.target.value })} className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors" />
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1">{new Date(employee.personalInfo?.dob).toLocaleDateString() || 'N/A'}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Emergency Contact & Additional Info (ReadOnly for all in this view for now) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-gray-50 dark:border-slate-700 transition-colors">
                            <div>
                                <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter">Emergency Contact</label>
                                <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 transition-colors">{employee.personalInfo?.emergencyContact?.name || 'N/A'} ({employee.personalInfo?.emergencyContact?.relation || '-'})</p>
                                <p className="text-gray-500 dark:text-slate-400 text-sm transition-colors">{employee.personalInfo?.emergencyContact?.phone || ''}</p>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter">Marital Status</label>
                                {isEditing ? (
                                    <select value={editData.maritalStatus} onChange={(e) => setEditData({ ...editData, maritalStatus: e.target.value })} className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors">
                                        <option value="Single">Single</option>
                                        <option value="Married">Married</option>
                                        <option value="Divorced">Divorced</option>
                                        <option value="Widowed">Widowed</option>
                                    </select>
                                ) : (
                                    <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 transition-colors">{employee.personalInfo?.maritalStatus || 'N/A'}</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'job' && (
                    <div className="space-y-8">
                        <div>
                            <h3 className="text-xs font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-6 transition-colors">Employment Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter transition-colors">Department</label>
                                    {isEditing && canEditCore ? (
                                        <select
                                            value={editData.department}
                                            onChange={(e) => setEditData({ ...editData, department: e.target.value })}
                                            className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors"
                                        >
                                            <option value="">Select Department</option>
                                            {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                        </select>
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 transition-colors">{employee.professionalInfo?.department?.name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter transition-colors">Designation</label>
                                    {isEditing && canEditCore ? (
                                        <select
                                            value={editData.designation}
                                            onChange={(e) => setEditData({ ...editData, designation: e.target.value })}
                                            className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors"
                                        >
                                            <option value="">Select Designation</option>
                                            {designations.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                                        </select>
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 transition-colors">{employee.professionalInfo?.designation?.name}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter transition-colors">Work Mode</label>
                                    {isEditing && canEditCore ? (
                                        <select
                                            value={editData.workMode}
                                            onChange={(e) => setEditData({ ...editData, workMode: e.target.value })}
                                            className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors"
                                        >
                                            <option value="On-site">On-site</option>
                                            <option value="Remote">Remote</option>
                                            <option value="Hybrid">Hybrid</option>
                                        </select>
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 transition-colors">{employee.professionalInfo?.workMode}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter transition-colors">Joining Date</label>
                                    <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 transition-colors">{new Date(employee.professionalInfo?.joiningDate).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter transition-colors">Reporting Manager</label>
                                    {isEditing && canEditCore ? (
                                        <select
                                            value={editData.reportingManager}
                                            onChange={(e) => setEditData({ ...editData, reportingManager: e.target.value })}
                                            className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors"
                                        >
                                            <option value="">No Manager / Select Manager</option>
                                            {managers.map(m => (
                                                <option key={m._id} value={m._id}>{m.userId?.name} ({m.professionalInfo?.designation?.name})</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 transition-colors">
                                            {employee.professionalInfo?.reportingManager?.userId?.name || 'No Manager assigned'}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter transition-colors">Work Location</label>
                                    {isEditing && canEditCore ? (
                                        <input
                                            type="text"
                                            value={editData.workLocation}
                                            onChange={(e) => setEditData({ ...editData, workLocation: e.target.value })}
                                            className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors"
                                        />
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 transition-colors">{employee.professionalInfo?.workLocation || 'N/A'}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'salary' && (
                    <div className="space-y-8 transition-colors">
                        <div>
                            <h3 className="text-xs font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-6 transition-colors">Financial Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter transition-colors">Basic Salary</label>
                                    {isEditing && canEditSalary ? (
                                        <input type="number" value={editData.salary} onChange={(e) => setEditData({ ...editData, salary: e.target.value })} className="w-full mt-1 border-2 border-gray-100 dark:border-slate-700 rounded-xl p-2.5 outline-none focus:border-primary dark:bg-slate-900 dark:text-white transition-colors" />
                                    ) : (
                                        <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 text-2xl transition-colors">₹{employee.salaryInfo?.basicSalary?.toLocaleString()}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-tighter transition-colors">Allowances (Fixed)</label>
                                    <p className="text-gray-900 dark:text-slate-200 font-bold mt-1 text-xl transition-colors">₹{employee.salaryInfo?.allowances?.toLocaleString()}</p>
                                </div>

                                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${isEditing ? (editData.isPFEligible ? 'border-primary/20 bg-primary/5' : 'border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50') : (employee.salaryInfo?.isPFEligible ? 'border-green-100 dark:border-green-900/30 bg-green-50/50 dark:bg-green-900/20' : 'border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50')}`}>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800 dark:text-white">PF Status</p>
                                            <p className="text-[10px] text-gray-500 dark:text-slate-400 font-medium">Provident Fund Eligibility</p>
                                        </div>
                                        {isEditing && canEditSalary ? (
                                            <button
                                                type="button"
                                                onClick={() => setEditData(prev => ({ ...prev, isPFEligible: !prev.isPFEligible }))}
                                                className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${editData.isPFEligible ? 'bg-primary justify-end' : 'bg-gray-300 dark:bg-slate-700 justify-start'}`}
                                            >
                                                <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                            </button>
                                        ) : (
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${employee.salaryInfo?.isPFEligible ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400'}`}>
                                                {employee.salaryInfo?.isPFEligible ? 'Eligible' : 'Not Eligible'}
                                            </span>
                                        )}
                                    </div>

                                    <div className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${isEditing ? (editData.isESIEligible ? 'border-primary/20 bg-primary/5' : 'border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50') : (employee.salaryInfo?.isESIEligible ? 'border-green-100 dark:border-green-900/30 bg-green-50/50 dark:bg-green-900/20' : 'border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50')}`}>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800 dark:text-white">ESI Status</p>
                                            <p className="text-[10px] text-gray-500 dark:text-slate-400 font-medium">Insurance Eligibility</p>
                                        </div>
                                        {isEditing && canEditSalary ? (
                                            <button
                                                type="button"
                                                onClick={() => setEditData(prev => ({ ...prev, isESIEligible: !prev.isESIEligible }))}
                                                className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${editData.isESIEligible ? 'bg-primary justify-end' : 'bg-gray-300 dark:bg-slate-700 justify-start'}`}
                                            >
                                                <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                            </button>
                                        ) : (
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${employee.salaryInfo?.isESIEligible ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400'}`}>
                                                {employee.salaryInfo?.isESIEligible ? 'Eligible' : 'Not Eligible'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'docs' && (
                    <div className="space-y-8 transition-colors">
                        <h3 className="text-xs font-black text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-6 transition-colors">Uploaded Documents</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[
                                { label: 'Resume', path: employee.documents?.resume, name: 'resume' },
                                { label: 'ID Proof', path: employee.documents?.idProof, name: 'idProof' },
                                { label: 'Offer Letter', path: employee.documents?.offerLetter, name: 'offerLetter' }
                            ].map((doc, idx) => (
                                <div key={idx} className="p-4 bg-gray-50/50 dark:bg-slate-900/50 rounded-2xl border border-gray-100 dark:border-slate-700 flex flex-col gap-3 group transition-colors">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center text-primary/70 dark:text-primary-light/70 border border-gray-100 dark:border-slate-700 shadow-sm transition-colors">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-gray-700 dark:text-slate-200 text-sm transition-colors">{doc.label}</span>
                                                {doc.path ? (
                                                    <span className="text-[10px] text-green-600 dark:text-green-400 font-bold uppercase tracking-wider transition-colors">Uploaded</span>
                                                ) : (
                                                    <span className="text-[10px] text-gray-400 dark:text-slate-500 font-medium transition-colors">Not Uploaded</span>
                                                )}
                                            </div>
                                        </div>
                                        {doc.path && (
                                            <a
                                                href={`${config.FILE_URL}/${doc.path}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-primary hover:text-white text-primary dark:text-primary-light transition-all bg-primary/10 dark:bg-primary/20"
                                                title="View Document"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                                            </a>
                                        )}
                                    </div>

                                    {isEditing && (
                                        <div className="relative mt-2">
                                            <label className="block text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 transition-colors">
                                                {doc.path ? 'Replace Document' : 'Upload Document'}
                                            </label>
                                            <input
                                                type="file"
                                                name={doc.name}
                                                onChange={handleFileChange}
                                                className="w-full text-[10px] text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-primary/10 file:text-primary dark:file:bg-primary/20 dark:file:text-primary-light hover:file:bg-primary/20 cursor-pointer bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-700 transition-colors"
                                            />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={modalConfig.isOpen}
                onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
                onConfirm={modalConfig.onConfirm}
                title={modalConfig.title}
                message={modalConfig.message}
                type={modalConfig.type}
            />
        </div>
    );
};

export default EmployeeProfile;
