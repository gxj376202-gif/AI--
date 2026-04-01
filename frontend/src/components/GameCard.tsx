import type { TStory } from '../types';
import { type FC } from 'react';

interface GameCardProps {
  story: TStory;
  onClick: (storyId: string) => void;
}

const GameCard: FC<GameCardProps> = ({ story, onClick }) => {
  const getDifficultyColor = (difficulty: TStory['difficulty']) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'hard':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div
      className="bg-slate-800 rounded-lg shadow-lg p-5 sm:p-6 w-full max-w-sm flex flex-col justify-between cursor-pointer select-none
                 transition-[transform,box-shadow] duration-200 ease-out hover:scale-[1.03] hover:shadow-2xl hover:ring-1 hover:ring-amber-400/25"
      onClick={() => onClick(story.id)}
    >
      <h3 className="text-lg sm:text-xl font-bold text-amber-400 mb-4">{story.title}</h3>
      <div className="flex justify-end">
        <span
          className={`text-xs sm:text-sm font-semibold px-3 py-1 rounded-full text-white ${getDifficultyColor(story.difficulty)}`}
        >
          {story.difficulty.toUpperCase()}
        </span>
      </div>
    </div>
  );
};

export default GameCard;
