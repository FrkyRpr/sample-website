import axios from 'axios';
import { useState, useEffect } from 'react';

export const SampleManager = () => {
  const [samples, setSamples] = useState([]);
  const [archivedSamples, setArchivedSamples] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSamples = async () => {
      try {
        const activeResponse = await axios.get('/api/samples');
        setSamples(activeResponse.data.samples || []);

        const archivedResponse = await axios.get('/api/samples?only_trashed=1');
        setArchivedSamples(archivedResponse.data.samples || []);
      } catch (error) {
        setError(error.message);
        console.error('Error fetching samples:', error);
      }
    };

    fetchSamples();
  }, []);

  const addSample = async (sampleData) => {
    try {
      const response = await axios.post('/api/samples', sampleData);
      setSamples((prev) => [...prev, response.data]);
    } catch (error) {
      setError(error.message);
      console.error('Error adding sample:', error);
    }
  };

  const updateSample = async (id, updatedData) => {
    try {
      const response = await axios.put(`/api/samples/${id}`, updatedData);
      setSamples((prev) =>
        prev.map((item) => (item.id === id ? response.data.samples : item))
      );
    } catch (error) {
      setError(error.message);
      console.error('Error updating sample:', error);
    }
  };

  const deleteSample = async (id) => {
    try {
      await axios.delete(`/api/samples/${id}`);
      setSamples((prev) => prev.filter((item) => item.id !== id));
      const response = await axios.get('/api/samples?only_trashed=1');
      setArchivedSamples(response.data.samples || []);
    } catch (error) {
      setError(error.message);
      console.error('Error archiving sample:', error);
    }
  };

  const restoreSample = async (id) => {
    try {
      await axios.post(`/api/samples/${id}/restore`);
      setArchivedSamples((prev) => prev.filter((item) => item.id !== id));
      const response = await axios.get('/api/samples');
      setSamples(response.data.samples || []);
    } catch (error) {
      setError(error.message);
      console.error('Error restoring sample:', error);
    }
  };

  const forceDeleteSample = async (id) => {
    try {
      await axios.delete(`/api/samples/${id}/force`);
      setArchivedSamples((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      setError(error.message);
      console.error('Error permanently deleting sample:', error);
    }
  };

  return {
    samples,
    archivedSamples,
    error,
    addSample,
    updateSample,
    deleteSample,
    restoreSample,
    forceDeleteSample,
  };
};