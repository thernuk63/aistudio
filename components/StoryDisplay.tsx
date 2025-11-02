
import React from 'react';

interface StoryDisplayProps {
  story: string;
}

export const StoryDisplay: React.FC<StoryDisplayProps> = ({ story }) => {
  return (
    <div className="text-gray-200 font-serif text-lg leading-relaxed animate-fade-in">
      <p>{story}</p>
    </div>
  );
};
