// Note: These error messages cannot be easily translated as they occur in a service layer
// without access to the React context. They would need to be handled at the component level.

const ELEVENLABS_API_KEY = import.meta.env.VITE_ELEVENLABS_API_KEY;
const ELEVENLABS_BASE_URL = 'https://api.elevenlabs.io/v1/text-to-speech';

export const textToSpeech = async (text: string, voiceId: string = 'L0Dsvb3SLTyegXwtm47J'): Promise<Blob> => {
  if (!ELEVENLABS_API_KEY) {
    // This error is handled at the component level where translation is available
    throw new Error('ElevenLabs API key is not configured. Please add VITE_ELEVENLABS_API_KEY to your .env file.');
  }

  try {
    const response = await fetch(`${ELEVENLABS_BASE_URL}/${voiceId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API Error Response:', errorText);
      throw new Error(`ElevenLabs API request failed: ${response.status} ${response.statusText}`);
    }

    const audioBlob = await response.blob();
    return audioBlob;

  } catch (error) {
    console.error('Error generating speech with ElevenLabs:', error);
    throw new Error('Failed to generate speech. Please try again.');
  }
};