import { useState } from 'react';
import DepartmentList from '../admin/DepartmentList';
import DesignationList from '../admin/DesignationList';

const OrganizationView = () => {
    const [activeTab, setActiveTab] = useState('departments');

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Organization Overview</h1>

            <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden min-h-[600px]">
                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    <button
                        className={`px-6 py-4 text-sm font-medium ${activeTab === 'departments' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('departments')}
                    >
                        Departments
                    </button>
                    <button
                        className={`px-6 py-4 text-sm font-medium ${activeTab === 'designations' ? 'border-b-2 border-purple-600 text-purple-600' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('designations')}
                    >
                        Designations
                    </button>
                </div>

                {/* Content */}
                <div className="p-0">
                    {activeTab === 'departments' && <DepartmentList readOnly={true} />}
                    {activeTab === 'designations' && <DesignationList readOnly={true} />}
                </div>
            </div>
        </div>
    );
};

export default OrganizationView;
