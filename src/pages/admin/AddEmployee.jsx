import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AddEmployee = () => {
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [employees, setEmployees] = useState([]); // For reporting manager selection
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successData, setSuccessData] = useState(null);

    const [formData, setFormData] = useState({
        // Account
        name: '',
        email: '',
        password: Math.random().toString(36).slice(-6), // System generated 6-char password
        role: 'employee',
        employeeId: `EMP-${Math.floor(1000 + Math.random() * 9000)}`, // Initial auto-gen

        // Personal
        dob: '',
        gender: '',
        maritalStatus: 'Single',
        address: '',
        phone: '',
        bio: '', // About employee

        // Professional
        department: '',
        designation: '',
        joiningDate: new Date().toISOString().split('T')[0],
        employmentType: 'Full-time',
        reportingManager: '',
        workMode: 'On-site',
        workLocation: '',

        // Salary
        salary: '',
        allowances: 0,
        deductions: 0,
        isPFEligible: true,
        isESIEligible: true
    });

    const [files, setFiles] = useState({
        profilePhoto: null,
        resume: null,
        idProof: null,
        offerLetter: null
    });

    const [previews, setPreviews] = useState({
        profilePhoto: null
    });

    const [selectedAvatar, setSelectedAvatar] = useState('');
    const [showAvatarSelector, setShowAvatarSelector] = useState(false);

    // Avatar preset URLs (same as EmployeeProfile)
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

    useEffect(() => {
        const fetchBaseData = async () => {
            try {
                const [deptRes, desigRes, empRes] = await Promise.all([
                    api.get('/departments'),
                    api.get('/designations'),
                    api.get('/employees')
                ]);
                if (deptRes.success) setDepartments(deptRes.data.filter(d => d.status === 'active'));
                if (desigRes.success) setDesignations(desigRes.data.filter(d => d.status === 'active'));
                if (empRes.success) setEmployees(empRes.data);
            } catch (err) {
                console.error("Data fetch error:", err);
            }
        };
        fetchBaseData();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'designation') {
            const selectedDesig = designations.find(d => d._id === value);
            if (selectedDesig) {
                setFormData(prev => ({
                    ...prev,
                    designation: value,
                    department: selectedDesig.department?._id || selectedDesig.department || ''
                }));
                setError('');
                return;
            }
        }

        setFormData(prev => ({ ...prev, [name]: value }));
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

    const validateStep = () => {
        switch (currentStep) {
            case 1:
                if (!formData.name || !formData.email || !formData.password) {
                    setError('Please fill in all required account fields.');
                    return false;
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                    setError('Please enter a valid email address.');
                    return false;
                }
                break;
            case 2:
                if (!formData.phone || !formData.dob || !formData.gender || !formData.address) {
                    setError('Please fill in all mandatory personal details (Phone, DOB, Gender, Address).');
                    return false;
                }
                break;
            case 3:
                if (!formData.designation) {
                    setError('Please select a Designation.');
                    return false;
                }
                if (!formData.department) {
                    setError('The selected designation does not have an associated department. Please check designation settings.');
                    return false;
                }
                break;
            case 4:
                if (!formData.salary || Number(formData.salary) <= 0) {
                    setError('Please enter a valid basic salary.');
                    return false;
                }
                break;
            case 5:
                if (!files.idProof || !files.resume) {
                    setError('Please upload at least ID Proof and Resume.');
                    return false;
                }
                break;
            default:
                break;
        }
        setError('');
        return true;
    };

    const nextStep = (e) => {
        if (e) e.preventDefault();
        if (!validateStep()) return;

        if (currentStep < 5) {
            // Immediate protection: If moving to the final step, disable submission for 1 second
            // to prevent "Double Click" skip from previous step button.
            if (currentStep === 4) {
                setSubmitDisabled(true);
                setTimeout(() => setSubmitDisabled(false), 1000);
            }
            console.log(`Moving from step ${currentStep} to ${currentStep + 1}`);
            setCurrentStep(prev => prev + 1);
            window.scrollTo(0, 0);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
        }
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();

        // Ensure submission only happens on the final step
        if (currentStep !== 5) return;

        setLoading(true);
        setError('');

        const formDataToSend = new FormData();

        // Append all form fields
        Object.keys(formData).forEach(key => {
            if (formData[key]) {
                formDataToSend.append(key, formData[key]);
            }
        });

        // Append selected avatar if chosen
        if (selectedAvatar && !files.profilePhoto) {
            formDataToSend.append('selectedAvatar', selectedAvatar);
        }

        // Append files
        Object.keys(files).forEach(key => {
            if (files[key]) {
                formDataToSend.append(key, files[key]);
            }
        });

        try {
            const res = await api.post('/employees', formDataToSend, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.success) {
                // Show toast notification that credentials were sent
                toast.success(`🎉 Employee created! Login credentials sent to ${formData.email}`, {
                    duration: 5000,
                    position: 'top-center',
                    style: {
                        background: '#10b981',
                        color: '#fff',
                        fontWeight: 'bold',
                        padding: '16px',
                        borderRadius: '12px'
                    }
                });

                // Extract tempPassword from backend response
                const tempPassword = res.data?.tempPassword || formData.password || 'TempPass123';

                setSuccessData({
                    email: formData.email,
                    password: tempPassword, // Use the actual temp password from backend
                    name: formData.name
                });
            } else {
                setError(res.message || 'Failed to create employee');
            }
        } catch (err) {
            console.error('Employee creation error:', err);
            setError(err.response?.data?.message || 'Server error occurred');
        } finally {
            setLoading(false);
        }
    };

    const [submitDisabled, setSubmitDisabled] = useState(false);
    useEffect(() => {
        if (currentStep === 5) {
            setSubmitDisabled(true);
            setTimeout(() => setSubmitDisabled(false), 500);
        }
    }, [currentStep]);

    if (successData) {
        return (
            <div className="p-6 max-w-2xl mx-auto text-center bg-white rounded-2xl shadow-xl border border-gray-100 mt-10">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 transition-colors">Employee Created!</h2>
                <p className="text-gray-500 mb-4 transition-colors">Onboarding successful for <span className="font-bold text-primary">{successData.name}</span></p>
                <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-4 py-3 rounded-xl inline-flex items-center gap-2 mb-8 font-medium transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>
                    A confirmation email with login credentials has been sent.
                </div>

                <div className="bg-primary/5 dark:bg-primary/10 p-6 rounded-2xl border border-primary/10 dark:border-primary/20 mb-8 text-left transition-colors">
                    <p className="text-xs font-bold text-primary/60 dark:text-primary-light/60 uppercase tracking-widest mb-4 transition-colors">Credentials Sent to Employee</p>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Email:</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">{successData.email}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-gray-600">Temporary Password:</span>
                            <span className="font-mono font-bold text-slate-900 dark:text-white">••••••••</span>
                        </div>
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-4">
                            <p className="text-xs text-amber-800 flex items-center gap-2">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                Password hidden for security. Credentials have been emailed to the employee.
                            </p>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => navigate('/admin/employees')}
                    className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
                >
                    Back to Employee List
                </button>
            </div>
        );
    }

    const StepIndicator = () => (
        <div className="flex items-center justify-between mb-10 px-4">
            {[1, 2, 3, 4, 5].map((step) => (
                <div key={step} className="flex flex-col items-center flex-1 relative">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold z-10 transition-all duration-300 ${currentStep === step ? 'bg-primary text-white ring-4 ring-primary/10 ring-offset-2 dark:ring-offset-slate-900' :
                        currentStep > step ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-slate-400'
                        }`}>
                        {currentStep > step ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                        ) : step}
                    </div>
                    <span className={`text-[10px] uppercase font-black mt-2 tracking-tighter ${currentStep === step ? 'text-primary' : 'text-gray-400 dark:text-slate-500'}`}>
                        {step === 1 ? 'Account' : step === 2 ? 'Personal' : step === 3 ? 'Professional' : step === 4 ? 'Salary' : 'Docs'}
                    </span>
                    {step < 5 && (
                        <div className={`absolute h-1 w-full top-5 left-1/2 -z-0 transition-colors duration-300 ${currentStep > step ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                    )}
                </div>
            ))}
        </div>
    );

    return (
        <div className="p-8 max-w-[1600px] mx-auto shadow-2xl rounded-[2.5rem] bg-gray-50/50 dark:bg-slate-900/50 mt-4 border border-white dark:border-slate-800 transition-colors">
            <div className="flex justify-between items-center mb-8 px-4">
                <h2 className="text-3xl font-black text-gray-900 dark:text-white transition-colors">Onboard Employee</h2>
                <button
                    onClick={() => navigate('/admin/employees')}
                    className="px-4 py-2 bg-white dark:bg-slate-800 border border-red-100 dark:border-red-900/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    Cancel
                </button>
            </div>

            <StepIndicator />

            {error && <div className="mx-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 mb-8 text-red-700 dark:text-red-400 font-medium rounded-r-lg">{error}</div>}

            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
                    {/* STEP 1: ACCOUNT */}
                    {currentStep === 1 && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-3 transition-colors">
                                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">1</span>
                                Account Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Full Name *</label>
                                    <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" placeholder="e.g. John Doe" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Email *</label>
                                    <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" placeholder="john@company.com" disabled={currentStep !== 1} />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Temporary Password *</label>
                                    <input type="password" name="password" value={formData.password} onChange={handleChange} required className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Employee ID (System Generated)</label>
                                    <input type="text" name="employeeId" value={formData.employeeId} readOnly className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 text-primary font-bold outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Assign System Role</label>
                                    <select name="role" value={formData.role} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors cursor-pointer">
                                        <option value="employee" className="dark:bg-slate-800">Employee</option>
                                        <option value="hr" className="dark:bg-slate-800">HR Manager</option>
                                        <option value="admin" className="dark:bg-slate-800">Administrator</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 2: PERSONAL */}
                    {currentStep === 2 && (
                        <div className="space-y-6">
                            <div className="flex items-start justify-between mb-4">
                                <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-3 transition-colors">
                                    <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">2</span>
                                    Personal Details
                                </h3>

                                {/* Profile Photo/Avatar Section */}
                                <div className="flex flex-col items-center gap-3">
                                    {/* Profile Photo Display */}
                                    <div className="w-24 h-24 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden relative group transition-colors">
                                        {previews.profilePhoto || selectedAvatar ? (
                                            <img
                                                src={previews.profilePhoto || selectedAvatar}
                                                className="w-full h-full object-cover"
                                                alt="Profile"
                                            />
                                        ) : (
                                            <svg className="w-12 h-12 text-slate-300 dark:text-slate-600 transition-colors" fill="currentColor" viewBox="0 0 24 24">
                                                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                            </svg>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowAvatarSelector(true)}
                                            className="px-4 py-2 text-xs font-bold text-primary border border-primary rounded-lg hover:bg-primary/10 transition-all"
                                        >
                                            Choose Avatar
                                        </button>
                                        <label className="px-4 py-2 text-xs font-bold text-white bg-primary rounded-lg hover:bg-primary-dark transition-all cursor-pointer">
                                            Upload Photo
                                            <input
                                                type="file"
                                                name="profilePhoto"
                                                onChange={(e) => {
                                                    handleFileChange(e);
                                                    setSelectedAvatar('');
                                                }}
                                                className="hidden"
                                                accept="image/*"
                                            />
                                        </label>
                                    </div>
                                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-tighter">Profile Photo</span>
                                </div>
                            </div>

                            {/* Avatar Selector Modal */}
                            {showAvatarSelector && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setShowAvatarSelector(false)}>
                                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 border border-white dark:border-slate-700 transition-colors" onClick={(e) => e.stopPropagation()}>
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white transition-colors">Choose Avatar</h3>
                                            <button
                                                type="button"
                                                onClick={() => setShowAvatarSelector(false)}
                                                className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-300"
                                            >
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>

                                        {/* Upload New / Remove Buttons */}
                                        <div className="flex gap-2 mb-6">
                                            <label className="flex-1 py-3 px-4 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all group cursor-pointer">
                                                <svg className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                                </svg>
                                                <span className="text-sm font-semibold text-gray-500 dark:text-slate-400 group-hover:text-primary transition-colors">Upload New</span>
                                                <input
                                                    type="file"
                                                    name="profilePhoto"
                                                    onChange={(e) => {
                                                        handleFileChange(e);
                                                        setSelectedAvatar('');
                                                        setShowAvatarSelector(false);
                                                    }}
                                                    className="hidden"
                                                    accept="image/*"
                                                />
                                            </label>

                                            {(previews.profilePhoto || selectedAvatar) && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setPreviews(prev => ({ ...prev, profilePhoto: null }));
                                                        setFiles(prev => ({ ...prev, profilePhoto: null }));
                                                        setSelectedAvatar('');
                                                        setShowAvatarSelector(false);
                                                    }}
                                                    className="flex-1 py-3 px-4 border-2 border-red-100 bg-red-50/50 text-red-500 rounded-xl flex items-center justify-center gap-2 hover:bg-red-50 transition-all font-bold text-sm"
                                                >
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                    Remove
                                                </button>
                                            )}
                                        </div>

                                        {/* Male Presets */}
                                        <div className="mb-4">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Male Presets</p>
                                            <div className="grid grid-cols-4 gap-4">
                                                {MALE_AVATARS.map((avatar, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedAvatar(avatar);
                                                            setPreviews(prev => ({ ...prev, profilePhoto: null }));
                                                            setFiles(prev => ({ ...prev, profilePhoto: null }));
                                                            setShowAvatarSelector(false);
                                                        }}
                                                        className="aspect-square rounded-xl bg-slate-50 border-2 border-transparent hover:border-primary hover:scale-105 transition-all overflow-hidden"
                                                    >
                                                        <img src={avatar} alt={`Male Avatar ${idx + 1}`} className="w-full h-full object-cover" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Female Presets */}
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Female Presets</p>
                                            <div className="grid grid-cols-4 gap-4">
                                                {FEMALE_AVATARS.map((avatar, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedAvatar(avatar);
                                                            setPreviews(prev => ({ ...prev, profilePhoto: null }));
                                                            setFiles(prev => ({ ...prev, profilePhoto: null }));
                                                            setShowAvatarSelector(false);
                                                        }}
                                                        className="aspect-square rounded-xl bg-slate-50 border-2 border-transparent hover:border-primary hover:scale-105 transition-all overflow-hidden"
                                                    >
                                                        <img src={avatar} alt={`Female Avatar ${idx + 1}`} className="w-full h-full object-cover" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Phone Number</label>
                                    <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Date of Birth</label>
                                    <input type="date" name="dob" value={formData.dob} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Gender</label>
                                    <select name="gender" value={formData.gender} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors cursor-pointer">
                                        <option value="" className="dark:bg-slate-800">Select Gender</option>
                                        <option value="Male" className="dark:bg-slate-800">Male</option>
                                        <option value="Female" className="dark:bg-slate-800">Female</option>
                                        <option value="Other" className="dark:bg-slate-800">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Marital Status</label>
                                    <select name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors cursor-pointer">
                                        <option value="Single" className="dark:bg-slate-800">Single</option>
                                        <option value="Married" className="dark:bg-slate-800">Married</option>
                                        <option value="Divorced" className="dark:bg-slate-800">Divorced</option>
                                        <option value="Widowed" className="dark:bg-slate-800">Widowed</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Residential Address</label>
                                    <textarea name="address" value={formData.address} onChange={handleChange} rows="3" className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" placeholder="Enter full address..."></textarea>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">About Employee</label>
                                    <textarea
                                        name="bio"
                                        value={formData.bio}
                                        onChange={handleChange}
                                        rows="4"
                                        maxLength="500"
                                        className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none resize-none dark:text-slate-200 transition-colors"
                                        placeholder="Brief professional summary, skills, or background (max 500 characters)..."
                                    ></textarea>
                                    <div className="text-xs text-gray-400 dark:text-slate-500 mt-1 text-right transition-colors">{formData.bio.length}/500 characters</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 3: PROFESSIONAL */}
                    {currentStep === 3 && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-3 transition-colors">
                                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">3</span>
                                Professional Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 transition-colors">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Designation *</label>
                                    <select name="designation" value={formData.designation} onChange={handleChange} required className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors cursor-pointer">
                                        <option value="" className="dark:bg-slate-800">Select Designation</option>
                                        {designations.map(d => <option key={d._id} value={d._id} className="dark:bg-slate-800">{d.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Department (Auto-assigned)</label>
                                    <div className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 text-primary font-bold min-h-[50px] transition-colors">
                                        {departments.find(d => d._id === formData.department)?.name || <span className="text-gray-400 dark:text-slate-500 font-normal">Select a designation first</span>}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Joining Date</label>
                                    <input type="date" name="joiningDate" value={formData.joiningDate} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Employment Type</label>
                                    <select name="employmentType" value={formData.employmentType} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors cursor-pointer">
                                        <option value="Full-time" className="dark:bg-slate-800 transition-colors">Full-time</option>
                                        <option value="Part-time" className="dark:bg-slate-800 transition-colors">Part-time</option>
                                        <option value="Contract" className="dark:bg-slate-800 transition-colors">Contract</option>
                                        <option value="Intern" className="dark:bg-slate-800 transition-colors">Intern</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Reporting Manager</label>
                                    <select name="reportingManager" value={formData.reportingManager} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors cursor-pointer">
                                        <option value="" className="dark:bg-slate-800 transition-colors">Select Manager</option>
                                        {employees.map(emp => <option key={emp._id} value={emp._id} className="dark:bg-slate-800 transition-colors">{emp.userId?.name} ({emp.employeeId})</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Work Mode</label>
                                    <select name="workMode" value={formData.workMode} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors cursor-pointer">
                                        <option value="On-site" className="dark:bg-slate-800 transition-colors">On-site (Office)</option>
                                        <option value="Remote" className="dark:bg-slate-800 transition-colors">Remote (WfH)</option>
                                        <option value="Hybrid" className="dark:bg-slate-800 transition-colors">Hybrid</option>
                                    </select>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Work Location / Office Branch</label>
                                    <input type="text" name="workLocation" value={formData.workLocation} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" placeholder="e.g. New York HQ" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 4: SALARY */}
                    {currentStep === 4 && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-3 transition-colors">
                                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">4</span>
                                Salary & Compensation
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Basic Salary (Monthly) *</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-3.5 text-gray-400 font-bold">₹</span>
                                        <input type="number" name="salary" value={formData.salary} onChange={handleChange} required className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 pl-8 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Allowances</label>
                                    <input type="number" name="allowances" value={formData.allowances} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">Total Deductions</label>
                                    <input type="number" name="deductions" value={formData.deductions} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-xl p-3 focus:ring-2 focus:ring-primary/50 outline-none dark:text-slate-200 transition-colors" />
                                </div>
                                <div className="bg-primary/5 dark:bg-primary/10 p-4 rounded-2xl flex flex-col justify-center transition-colors">
                                    <span className="text-xs uppercase font-black text-primary/40 dark:text-primary-light/40 tracking-widest transition-colors">Net Payable Estimate</span>
                                    <span className="text-2xl font-black text-primary dark:text-primary-light transition-colors">
                                        ₹{(Number(formData.salary) + Number(formData.allowances) - Number(formData.deductions)).toLocaleString()}
                                    </span>
                                </div>

                                {/* Eligibility Toggles */}
                                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                                    <div className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${formData.isPFEligible ? 'border-primary/20 bg-primary/5 dark:bg-primary/10' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'}`}>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800 dark:text-slate-200 transition-colors">PF Deduction</p>
                                            <p className="text-[10px] text-gray-500 dark:text-slate-500 font-medium transition-colors">Standard provident fund deduction</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, isPFEligible: !prev.isPFEligible }))}
                                            className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${formData.isPFEligible ? 'bg-primary justify-end' : 'bg-gray-300 dark:bg-slate-600 justify-start'}`}
                                        >
                                            <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                        </button>
                                    </div>

                                    <div className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between ${formData.isESIEligible ? 'border-primary/20 bg-primary/5 dark:bg-primary/10' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900'}`}>
                                        <div>
                                            <p className="text-sm font-bold text-gray-800 dark:text-slate-200 transition-colors">ESI Deduction</p>
                                            <p className="text-[10px] text-gray-500 dark:text-slate-500 font-medium transition-colors">Employee State Insurance deduction</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, isESIEligible: !prev.isESIEligible }))}
                                            className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${formData.isESIEligible ? 'bg-primary justify-end' : 'bg-gray-300 dark:bg-slate-600 justify-start'}`}
                                        >
                                            <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* STEP 5: DOCUMENTS */}
                    {currentStep === 5 && (
                        <div className="space-y-6">
                            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-3 transition-colors">
                                <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">5</span>
                                Documentation
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                                {[
                                    { label: 'Resume / CV', name: 'resume' },
                                    { label: 'Identity Proof (ID)', name: 'idProof' },
                                    { label: 'Offer Letter', name: 'offerLetter' }
                                ].map((doc) => (
                                    <div key={doc.name} className="relative group">
                                        <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-2 transition-colors">{doc.label}</label>
                                        <div className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${files[doc.name] ? 'border-green-400 bg-green-50 dark:bg-green-900/10' : 'border-slate-200 dark:border-slate-700 hover:border-primary hover:bg-primary/5'}`}>
                                            <input type="file" name={doc.name} onChange={handleFileChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                                            {files[doc.name] ? (
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-8 h-8 text-green-500 mb-2" fill="currentColor" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" /></svg>
                                                    <span className="text-xs font-bold text-green-700 dark:text-green-400 truncate max-w-full italic">{files[doc.name].name}</span>
                                                </div>
                                            ) : (
                                                <div className="flex flex-col items-center">
                                                    <svg className="w-8 h-8 text-gray-300 dark:text-slate-600 mb-2 group-hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                                                    <span className="text-xs font-bold text-gray-400 dark:text-slate-500 group-hover:text-primary transition-colors">Click or drag to upload</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="mt-12 flex justify-between gap-4">
                        {currentStep > 1 ? (
                            <button
                                type="button"
                                onClick={prevStep}
                                className="px-8 py-3 bg-white border-2 border-gray-100 text-gray-600 font-bold rounded-xl hover:bg-gray-50 transition-all shadow-sm"
                            >
                                Previous
                            </button>
                        ) : <div></div>}

                        {currentStep < 5 ? (
                            <button
                                type="button"
                                key="btn-next"
                                onClick={nextStep}
                                className="px-10 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
                            >
                                Next Step
                            </button>
                        ) : (
                            <button
                                type="submit"
                                key="btn-submit"
                                disabled={loading || submitDisabled}
                                className="px-10 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-all shadow-lg shadow-green-200 disabled:bg-gray-400"
                            >
                                {loading ? 'Onboarding...' : 'Onboard Employee'}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddEmployee;
