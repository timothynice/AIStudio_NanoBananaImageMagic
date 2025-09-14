
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { Loader } from './components/Loader';
import { ResultDisplay } from './components/ResultDisplay';
import { WelcomeDisplay } from './components/WelcomeDisplay';
import { editImageWithNanoBanana } from './services/geminiService';
import type { EditedImageResult } from './types';

function fileToGenerativePart(file: File): Promise<{ mimeType: string; data: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error('Failed to read file as base64 string.'));
      }
      const base64String = reader.result.split(',')[1];
      resolve({
        mimeType: file.type,
        data: base64String,
      });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [result, setResult] = useState<EditedImageResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const imagePreviewUrl = imageFile ? URL.createObjectURL(imageFile) : null;

  const handleImageUpload = (file: File) => {
    setImageFile(file);
    setResult(null); // Clear previous results
    setError(null);
  };

  const handleSubmit = useCallback(async () => {
    if (!imageFile || !prompt) {
      setError('Please upload an image and enter a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const imagePart = await fileToGenerativePart(imageFile);
      const apiResult = await editImageWithNanoBanana(imagePart.data, imagePart.mimeType, prompt);
      setResult(apiResult);
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? `An error occurred: ${e.message}` : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, prompt]);

  const isButtonDisabled = !imageFile || !prompt || isLoading;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Control Panel */}
          <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700 flex flex-col gap-6">
            <ImageUploader onImageUpload={handleImageUpload} imagePreviewUrl={imagePreviewUrl} />
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-yellow-300 mb-2">
                2. Describe your edit
              </label>
              <textarea
                id="prompt"
                rows={4}
                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition placeholder-gray-500"
                placeholder="e.g., 'add a futuristic city in the background' or 'make it look like a watercolor painting'"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
            </div>
            <button
              onClick={handleSubmit}
              disabled={isButtonDisabled}
              className={`w-full py-3 px-4 rounded-lg font-semibold text-gray-900 transition-all duration-300 ease-in-out
                ${isButtonDisabled
                  ? 'bg-gray-600 cursor-not-allowed'
                  : 'bg-yellow-400 hover:bg-yellow-300 transform hover:-translate-y-1 shadow-lg shadow-yellow-500/20'
              }`}
            >
              {isLoading ? 'Generating...' : '✨ Apply Magic'}
            </button>
          </div>

          {/* Display Panel */}
          <div className="bg-gray-800/50 p-6 rounded-2xl shadow-lg border border-gray-700 flex items-center justify-center min-h-[400px] lg:min-h-0">
            {isLoading && <Loader />}
            {error && <div className="text-center text-red-400"><p className="font-bold">Error</p><p>{error}</p></div>}
            {!isLoading && !error && result && <ResultDisplay result={result} originalImageUrl={imagePreviewUrl ?? ''} />}
            {!isLoading && !error && !result && <WelcomeDisplay />}
          </div>
        </div>
      </main>
    </div>
  );
}
