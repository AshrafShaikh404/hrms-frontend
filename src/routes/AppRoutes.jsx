import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import Unauthorized from '../pages/Unauthorized';
import { useAuth } from '../context/AuthContext';

// Admin Pages
import DepartmentList from '../pages/admin/DepartmentList';
import DesignationList from '../pages/admin/DesignationList';
import OrganizationDashboard from '../pages/admin/OrganizationDashboard';
import EmployeeList from '../pages/admin/EmployeeList';
import AddEmployee from '../pages/admin/AddEmployee';
import EmployeeProfile from '../pages/admin/EmployeeProfile';
import AdminDashboard from '../pages/admin/Dashboard';
import EmployeeHistory from '../pages/admin/EmployeeHistory';

// HR Pages
import OrganizationView from '../pages/hr/OrganizationView';
import HRMyAttendance from '../pages/hr/MyAttendance';
import HRDashboard from '../pages/hr/Dashboard';

// Employee Pages
import MyOrganization from '../pages/employee/MyOrganization';
import Attendance from '../pages/employee/Attendance';
import EmployeeLeaves from '../pages/employee/Leaves';
import EmployeeDashboard from '../pages/employee/Dashboard';

// Shared Management
import HRAttendance from '../pages/hr/Attendance';
import HRLeaveRequests from '../pages/hr/LeaveRequests';

// Admin Pages (attendance)
import AdminAttendance from '../pages/admin/Attendance';
import AdminLeaves from '../pages/admin/Leaves';
import LeaveCalendar from '../pages/admin/LeaveCalendar';
import Shifts from '../pages/admin/Shifts';
import LeavePolicies from '../pages/admin/LeavePolicies';


// Performance Management
import PerformanceCycles from '../pages/admin/performance/PerformanceCycles';
import KPIConfig from '../pages/admin/performance/KPIConfig';
import PerformanceDashboard from '../pages/admin/performance/PerformanceDashboard'; // Admin view
import MyGoals from '../pages/employee/performance/MyGoals';
import SelfReview from '../pages/employee/performance/SelfReview';
import MyPerformance from '../pages/employee/performance/MyPerformance';
import ReviewEmployee from '../pages/admin/performance/ReviewEmployee';

// Reports
import ReportsDashboard from '../pages/admin/ReportsDashboard';
import PayrollReports from '../pages/admin/PayrollReports';
import AttendanceReports from '../pages/admin/AttendanceReports';
import PerformanceReports from '../pages/admin/PerformanceReports';

import ResetPasswordRequired from '../pages/auth/ResetPasswordRequired';
import ResetPassword from '../pages/auth/ResetPassword';

// Payroll
import Payroll from '../pages/admin/payroll/Payroll';
import MyPayslips from '../pages/employee/MyPayslips';

import NotificationReports from '../pages/admin/NotificationReports';
import DocumentsDashboard from '../pages/admin/DocumentsDashboard';
import MyDocuments from '../pages/employee/MyDocuments';

const AppRoutes = () => {
    const { user, loading } = useAuth();

    if (loading) return null;

    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route
                path="/reset-password-required"
                element={user ? <ResetPasswordRequired /> : <Navigate to="/login" replace />}
            />

            <Route element={<ProtectedRoute />}>
                <Route element={<DashboardLayout />}>

                    {/* Shared Admin/HR/Manager Management Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['admin', 'hr', 'Manager']} />}>
                        <Route path="/admin/employees" element={<EmployeeList />} />
                        <Route path="/admin/employees/add" element={<AddEmployee />} />
                        <Route path="/admin/employees/:id" element={<EmployeeProfile />} />
                        <Route path="/admin/employees/history" element={<EmployeeHistory />} />
                        <Route path="/admin/performance/cycles" element={<PerformanceCycles />} />
                        <Route path="/admin/performance/kpis" element={<KPIConfig />} />
                        <Route path="/admin/performance/dashboard" element={<PerformanceDashboard />} />
                        <Route path="/performance/review/:id" element={<ReviewEmployee />} />
                        <Route path="/admin/payroll" element={<Payroll />} />

                        {/* Reports */}
                        <Route path="/admin/reports" element={<ReportsDashboard />} />
                        <Route path="/admin/reports/payroll" element={<PayrollReports />} />
                        <Route path="/admin/reports/attendance" element={<AttendanceReports />} />
                        <Route path="/admin/reports/performance" element={<PerformanceReports />} />
                        <Route path="/admin/reports/notifications" element={<NotificationReports />} />
                        <Route path="/admin/documents" element={<DocumentsDashboard />} />
                    </Route>

                    {/* Admin Restricted Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                        <Route path="/admin/dashboard" element={<AdminDashboard />} />
                        <Route path="/admin/organization" element={<OrganizationDashboard />} />
                        <Route path="/admin/departments" element={<DepartmentList />} />
                        <Route path="/admin/designations" element={<DesignationList />} />
                        <Route path="/admin/attendance" element={<AdminAttendance />} />
                        <Route path="/admin/attendance/shifts" element={<Shifts />} />
                        <Route path="/admin/leaves" element={<AdminLeaves />} />
                        <Route path="/admin/leaves/calendar" element={<LeaveCalendar />} />
                        <Route path="/admin/leaves/policies" element={<LeavePolicies />} />
                    </Route>

                    {/* Shared HR/Employee (Individual Views + Payslips) */}
                    <Route element={<ProtectedRoute allowedRoles={['employee', 'hr']} />}>
                        <Route path="/employee/performance/goals" element={<MyGoals />} />
                        <Route path="/employee/performance/self-review" element={<SelfReview />} />
                        <Route path="/employee/performance/my-performance" element={<MyPerformance />} />
                        <Route path="/employee/payslips" element={<MyPayslips />} />
                        <Route path="/employee/profile" element={<EmployeeProfile />} />
                    </Route>

                    {/* HR Restricted Management Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['hr']} />}>
                        <Route path="/hr/dashboard" element={<HRDashboard />} />
                        <Route path="/hr/organization" element={<OrganizationView />} />
                        <Route path="/hr/my-attendance" element={<HRMyAttendance />} />
                        <Route path="/hr/attendance" element={<HRAttendance />} />
                        <Route path="/hr/leaves" element={<HRLeaveRequests />} />
                        <Route path="/hr/leaves/calendar" element={<LeaveCalendar />} />
                        <Route path="/hr/leaves/policies" element={<LeavePolicies />} />
                        <Route path="/hr/my-leaves" element={<EmployeeLeaves />} />
                    </Route>

                    {/* Employee Only Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['employee']} />}>
                        <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
                        <Route path="/employee/organization" element={<MyOrganization />} />
                        <Route path="/employee/attendance" element={<Attendance />} />
                        <Route path="/employee/leaves/calendar" element={<LeaveCalendar />} />
                        <Route path="/employee/leaves" element={<EmployeeLeaves />} />
                        <Route path="/employee/documents" element={<MyDocuments />} />
                    </Route>

                    {/* Default Redirect */}
                    <Route path="/" element={<Navigate to={`/${user?.role}/dashboard`} replace />} />
                </Route>
            </Route>
        </Routes>
    );
};

export default AppRoutes;
