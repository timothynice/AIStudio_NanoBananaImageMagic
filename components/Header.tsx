
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="text-center p-6 border-b border-gray-700/50">
      <h1 className="text-4xl md:text-5xl font-bold">
        <span className="text-yellow-300">Nano Banana</span> Image Magic 🍌
      </h1>
      <p className="text-gray-400 mt-2">
        Powered by Gemini's `gemini-2.5-flash-image-preview` model
      </p>
    </header>
  );
};
