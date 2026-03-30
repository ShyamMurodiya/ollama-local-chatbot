const API_BASE_URL = 'http://localhost:5001/api';

export const checkServerStatus = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/status`);
    if (!response.ok) throw new Error('Server not responding ok');
    return await response.json();
  } catch {
    throw new Error('Could not connect to the backend server.');
  }
};

export const fetchModels = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/models`);
    const data = await response.json();
    return data; // { models: [{name, size, modifiedAt}], defaultModel }
  } catch {
    throw new Error('Could not fetch models from the backend.');
  }
};

export const sendMessageToApi = async (messages, model) => {
  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, model }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong processing your request');
    }

    return data;
  } catch (error) {
    throw new Error(error.message || 'Failed to connect to the backend API.');
  }
};
