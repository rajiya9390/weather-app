import axios from 'axios';

const API_KEY = '3b90f750ccf44c302231273188bb1a3e';
const BASE_URL = 'http://api.weatherstack.com';

const weatherApi = axios.create({
  baseURL: BASE_URL,
  params: {
    access_key: API_KEY,
  },
});

export const fetchCurrentWeather = async (query, units = 'm') => {
  try {
    const response = await weatherApi.get('/current', {
      params: { query, units },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching current weather:', error);
    throw error;
  }
};

export const fetchForecast = async (query, days = 7) => {
  try {
    const response = await weatherApi.get('/forecast', {
      params: { query, forecast_days: days },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching forecast:', error);
    throw error;
  }
};

export const fetchHistoricalWeather = async (query, date) => {
  try {
    const response = await weatherApi.get('/historical', {
      params: { query, historical_date: date },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching historical weather:', error);
    throw error;
  }
};

export const fetchAutocomplete = async (query) => {
  try {
    const response = await weatherApi.get('/autocomplete', {
      params: { query },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching autocomplete:', error);
    throw error;
  }
};
