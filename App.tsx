
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { PromptInput } from './components/PromptInput';
import { ActionButton } from './components/ActionButton';
import { ImageGrid } from './components/ImageGrid';
import { LoadingSpinner } from './components/LoadingSpinner';
import { GeneratedImage, InputImage } from './types';
import { generateImagesFromPrompt, editImageWithPrompt } from './services/geminiService';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [inputImage, setInputImage] = useState<InputImage | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = (image: InputImage | null) => {
    setInputImage(image);
    setGeneratedImages([]);
    setError(null);
  };

  const handleGenerate = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a prompt to generate images.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      let images: GeneratedImage[] = [];
      if (inputImage) {
        images = await editImageWithPrompt(prompt, inputImage.base64, inputImage.mimeType);
      } else {
        images = await generateImagesFromPrompt(prompt);
      }
      setGeneratedImages(images);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      console.error(err);
      setError(`Failed to generate images. ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [prompt, inputImage]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Column */}
          <div className="lg:col-span-4 bg-gray-800 rounded-2xl p-6 shadow-2xl border border-gray-700 h-fit">
            <h2 className="text-2xl font-bold mb-4 text-purple-400">Image Controls</h2>
            <div className="space-y-6">
              <ImageUploader onImageUpload={handleImageUpload} />
              <PromptInput
                prompt={prompt}
                setPrompt={setPrompt}
                placeholder={inputImage ? "Describe the edits you want to make..." : "Describe the image you want to create..."}
              />
              <ActionButton
                onClick={handleGenerate}
                isLoading={isLoading}
                disabled={!prompt || isLoading}
                text={inputImage ? "Edit Image" : "Generate Images"}
              />
            </div>
          </div>

          {/* Output Column */}
          <div className="lg:col-span-8">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center bg-gray-800 rounded-2xl p-8 h-full min-h-[500px] border border-gray-700">
                <LoadingSpinner />
                <p className="mt-4 text-lg text-purple-300">AI is creating magic... Please wait.</p>
                <p className="mt-2 text-sm text-gray-400">This can take up to a minute for high-quality images.</p>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center bg-red-900/20 border border-red-500 text-red-300 rounded-2xl p-8 h-full min-h-[500px]">
                <div className="text-center">
                   <p className="text-xl font-semibold">Oops! Something went wrong.</p>
                   <p className="mt-2">{error}</p>
                </div>
              </div>
            ) : generatedImages.length > 0 ? (
              <ImageGrid images={generatedImages} />
            ) : (
              <div className="flex flex-col items-center justify-center bg-gray-800 rounded-2xl p-8 h-full min-h-[500px] border border-dashed border-gray-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <h3 className="text-2xl font-bold text-gray-300">Your generated images will appear here</h3>
                <p className="text-gray-400 mt-2 text-center">Upload an image to edit or write a prompt to generate something new.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
