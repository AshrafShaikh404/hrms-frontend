const config = {
    API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5002/api/v1',
    FILE_URL: import.meta.env.VITE_FILE_URL || 'http://localhost:5002',
    ENV: import.meta.env.MODE,
};

export default config;
