import { type FC, useState } from 'react';
import type { TStory } from '../types';

interface StoryInfoProps {
  story: TStory;
}

const StoryInfo: FC<StoryInfoProps> = ({ story }) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  return (
    <div className="bg-slate-800 rounded-lg shadow-xl p-4 sm:p-6 mb-3 sm:mb-6">
      <h1 className="text-2xl sm:text-4xl font-bold text-amber-400 mb-3 text-center">{story.title}</h1>
      <div className="text-center mb-3 sm:mb-4">
        <span
          className={`text-xs sm:text-sm font-semibold px-3 py-1 rounded-full text-white ${
            story.difficulty === 'easy'
              ? 'bg-green-500'
              : story.difficulty === 'medium'
              ? 'bg-yellow-500'
              : 'bg-red-500'
          }`}
        >
          {story.difficulty.toUpperCase()}
        </span>
      </div>
      <div className="mb-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-left text-base sm:text-lg font-semibold text-gray-300 hover:text-amber-400 transition-colors"
        >
          汤面 {isExpanded ? '▲' : '▼'}
        </button>
        <div
          // 使用 max-h-0 和 max-h-screen 实现高度过渡动画
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isExpanded ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <p className="mt-2 text-gray-200 leading-relaxed text-sm sm:text-base">{story.surface}</p>
        </div>
      </div>
    </div>
  );
};

export default StoryInfo;
