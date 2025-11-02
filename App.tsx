
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { StoryDisplay } from './components/StoryDisplay';
import { ActionButton } from './components/ActionButton';
import { Loader } from './components/Loader';
import { SpeakerIcon } from './components/icons';
import { generateStoryFromImage, textToSpeech } from './services/geminiService';
import { useAudioPlayer } from './hooks/useAudioPlayer';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [story, setStory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { playAudio, isNarrating } = useAudioPlayer();

  const handleImageSelect = useCallback((file: File, dataUrl: string) => {
    setImageFile(file);
    setImageDataUrl(dataUrl);
    setStory(null);
    setError(null);
  }, []);

  const handleGenerateStory = useCallback(async () => {
    if (!imageFile) return;
    setIsLoading(true);
    setStory(null);
    setError(null);
    try {
      const generatedStory = await generateStoryFromImage(imageFile);
      setStory(generatedStory);
    } catch (e) {
      console.error(e);
      setError('Failed to generate story. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile]);

  const handleReadAloud = useCallback(async () => {
    if (!story || isNarrating) return;
    setIsLoading(true);
    setError(null);
    try {
      const audioData = await textToSpeech(story);
      await playAudio(audioData);
    } catch (e) {
      console.error(e);
      setError('Failed to narrate the story. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [story, isNarrating, playAudio]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 md:p-8 font-sans">
      <header className="w-full max-w-4xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
          AI Story Weaver
        </h1>
        <p className="text-gray-400 mt-2">
          Upload an image to inspire an AI-written story, then listen to it come alive.
        </p>
      </header>
      
      <main className="w-full max-w-4xl flex flex-col lg:flex-row gap-8">
        <div className="lg:w-1/2 flex flex-col gap-4 items-center">
          <ImageUploader onImageSelect={handleImageSelect} imageDataUrl={imageDataUrl} />
          <ActionButton
            onClick={handleGenerateStory}
            disabled={!imageFile || isLoading}
            className="w-full"
          >
            {isLoading && !story ? 'Weaving Tale...' : 'Write Opening Paragraph'}
          </ActionButton>
        </div>
        
        <div className="lg:w-1/2 flex flex-col gap-4">
          <div className="bg-gray-800 rounded-lg p-6 min-h-[200px] flex flex-col justify-center shadow-lg transition-all duration-300">
            {isLoading && <Loader message="AI is thinking..."/>}
            {!isLoading && error && <p className="text-red-400 text-center">{error}</p>}
            {!isLoading && !error && story && <StoryDisplay story={story} />}
            {!isLoading && !error && !story && (
              <p className="text-gray-500 text-center">Your generated story will appear here.</p>
            )}
          </div>
          {story && !isLoading && !error && (
             <ActionButton
              onClick={handleReadAloud}
              disabled={isNarrating || isLoading}
              className="flex items-center justify-center gap-2"
            >
              <SpeakerIcon />
              {isNarrating ? 'Narrating...' : 'Read Aloud'}
            </ActionButton>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
