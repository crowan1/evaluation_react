import api from './api';

export const getAllUsers = async () => {
    return await api.get('/users');
};

export const promoteUserToAdmin = async (userId) => {
    try {
        const response = await api.patch(`/usertype?id=${userId}`, {
            newType: 'admin'
        });
        return response;
    } catch (error) {
        try {
            const response = await api.patch(`/usertype/${userId}`, {
                newType: 'admin'
            });
            return response;
        } catch (secondError) {
            throw secondError;
        }
    }
};