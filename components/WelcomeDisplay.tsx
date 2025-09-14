
import React from 'react';

export const WelcomeDisplay: React.FC = () => {
    return (
        <div className="text-center text-gray-400 p-4">
            <div className="text-6xl mb-4">🎨</div>
            <h2 className="text-2xl font-bold text-gray-200 mb-2">Welcome to Image Magic!</h2>
            <p className="max-w-md mx-auto">
                Your edited image will appear here. Just upload an image and write a prompt to get started.
            </p>
        </div>
    );
}
