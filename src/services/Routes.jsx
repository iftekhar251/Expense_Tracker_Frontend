import { baseUrl } from "./BaseUrl";

export const apiRoutes = {
    // Authentication
    register: `${baseUrl}/auth/register`,
    login: `${baseUrl}/auth/login`,

    // Transactions
    getTransactions: `${baseUrl}/transactions`,
    createTransaction: `${baseUrl}/transactions`,
    filterTransactions: `${baseUrl}/transactions/filter`,

    getTransaction: (id) => `${baseUrl}/transactions/${id}`,
    updateTransaction: (id) => `${baseUrl}/transactions/${id}`,
    deleteTransaction: (id) => `${baseUrl}/transactions/${id}`,

    // Health Check
    healthCheck: `${baseUrl}/`,
};