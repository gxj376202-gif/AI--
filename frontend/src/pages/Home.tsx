import React, { type FC } from 'react';
import { useNavigate } from 'react-router-dom';
import { stories } from '../data/stories';
import GameCard from '../components/GameCard';

const Home: FC = React.memo(() => {
  const navigate = useNavigate();

  const handleCardClick = (storyId: string) => {
    navigate(`/game/${storyId}`);
  };

  return (
    <div className="bg-slate-900 text-amber-400 min-h-[100dvh] px-4 py-6 sm:p-8">
      <h1 className="text-3xl sm:text-5xl font-bold text-center mb-8 sm:mb-12">🐢 AI 海龟汤</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 justify-items-center">
        {stories.map((story) => (
          <GameCard key={story.id} story={story} onClick={handleCardClick} />
        ))}
      </div>
    </div>
  );
});

export default Home;
