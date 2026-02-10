import { useAuth } from '../context/AuthContext';

const Dashboard = ({ role }) => {
    const { logout } = useAuth();
    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">{role} Dashboard</h1>
            <p>Welcome to the {role} dashboard.</p>
            <button
                onClick={logout}
                className="mt-4 bg-red-500 text-white px-4 py-2 rounded"
            >
                Logout
            </button>
        </div>
    );
};

export default Dashboard;
