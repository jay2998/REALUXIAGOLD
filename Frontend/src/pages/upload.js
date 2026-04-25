import * as ImagePicker from 'expo-image-picker';
import apiClient from '../../apiClient';

/**
 * Picks and uploads media (Image or Video) to the server.
 * @param {string} endpoint - The API endpoint for uploads.
 */
export const uploadMedia = async (endpoint = '/properties/upload') => {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  
  if (status !== 'granted') {
    alert('Sorry, we need camera roll permissions to make this work!');
    return null;
  }

  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.All, // Allows both Images and Videos
    allowsEditing: true,
    quality: 0.8,
  });

  if (!result.canceled) {
    const media = result.assets[0];
    const formData = new FormData();
    
    formData.append('file', {
      uri: media.uri,
      name: media.uri.split('/').pop(),
      type: media.type === 'video' ? 'video/mp4' : 'image/jpeg',
    });

    try {
      const response = await apiClient.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      console.error('Upload failed:', error);
      throw error;
    }
  }
  return null;
};