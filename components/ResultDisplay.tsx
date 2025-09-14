
import React from 'react';
import type { EditedImageResult } from '../types';

interface ResultDisplayProps {
  result: EditedImageResult;
  originalImageUrl: string;
}

const ImageCard: React.FC<{ title: string, imageUrl: string }> = ({ title, imageUrl }) => (
    <div className="flex flex-col items-center gap-2">
        <h3 className="text-lg font-semibold text-yellow-300">{title}</h3>
        <div className="w-full aspect-square bg-gray-900/50 rounded-lg overflow-hidden border border-gray-600">
            <img src={imageUrl} alt={title} className="w-full h-full object-contain" />
        </div>
    </div>
);


export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, originalImageUrl }) => {
  return (
    <div className="w-full flex flex-col gap-4 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ImageCard title="Original" imageUrl={originalImageUrl} />
            <ImageCard title="Edited" imageUrl={result.imageUrl} />
        </div>
        {result.text && (
             <div className="mt-4 bg-gray-900/70 p-4 rounded-lg border border-gray-600">
                <h4 className="font-semibold text-yellow-300 mb-2">Model's Note:</h4>
                <p className="text-gray-300 whitespace-pre-wrap">{result.text}</p>
            </div>
        )}
    </div>
  );
};
