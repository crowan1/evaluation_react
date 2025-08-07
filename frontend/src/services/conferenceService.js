import api from './api';

class ConferenceService {
    async getAll() {
        const response = await api.get('/conferences');
        return response.data;
    }

    async getById(id) {
        try {
            const response = await api.get(`/conference/${id}`);

            if (response.data.conference) {
                return response.data.conference;
            } else if (response.data) {
                return response.data;
            } else {
                throw new Error('Conference data not found in response');
            }
        } catch (error) {
            throw error;
        }
    }

    async create(conferenceData) {
        const formattedData = {
            ...conferenceData,
            date: conferenceData.date,
            img: conferenceData.img || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRvrAN4UzUgV0QvQIE9bKX0QdrdUioABkGcww&s',
            speakers: conferenceData.speakers || [],
            stakeholders: conferenceData.stakeholders || [],
            osMap: {
                addressl1: conferenceData.osMap?.addressl1 || '',
                addressl2: conferenceData.osMap?.addressl2 || '',
                postalCode: conferenceData.osMap?.postalCode || '',
                city: conferenceData.osMap?.city || '',
                coordinates: conferenceData.osMap?.coordinates || []
            },
            design: {
                mainColor: conferenceData.design?.mainColor || '#007bff',
                secondColor: conferenceData.design?.secondColor || '#f8f9fa'
            },
            invitedUsers: conferenceData.invitedUsers || []
        };

        const response = await api.post('/conference', formattedData);
        return response.data;
    }

    async update(id, conferenceData) {
        const formattedData = {
            ...conferenceData,
            date: conferenceData.date,
            img: conferenceData.img,
            speakers: conferenceData.speakers || [],
            stakeholders: conferenceData.stakeholders || [],
            osMap: {
                addressl1: conferenceData.osMap?.addressl1 || '',
                addressl2: conferenceData.osMap?.addressl2 || '',
                postalCode: conferenceData.osMap?.postalCode || '',
                city: conferenceData.osMap?.city || '',
                coordinates: conferenceData.osMap?.coordinates || []
            },
            design: {
                mainColor: conferenceData.design?.mainColor || '#007bff',
                secondColor: conferenceData.design?.secondColor || '#f8f9fa'
            },
            invitedUsers: conferenceData.invitedUsers || []
        };

        const response = await api.patch(`/conference/${id}`, formattedData);
        return response.data;
    }

    async delete(id) {
        const response = await api.delete(`/conference/${id}`);
        return response.data;
    }
}

export default new ConferenceService();