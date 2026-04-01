import { type FC, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ChatBox from '../components/ChatBox';
import StoryInfo from '../components/StoryInfo';
import { stories } from '../data/stories';
import type { TMessage } from '../types';
import { askAI } from '../utils/api';

const Game: FC = () => {
  const { storyId } = useParams<{ storyId: string }>();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<TMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const story = stories.find((s) => s.id === storyId);

  useEffect(() => {
    if (!story) {
      navigate('/');
    }
  }, [story, navigate]);

  if (!story) {
    return null;
  }

  const onSendMessage = async (text: string) => {
    const newUserMessage: TMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    setMessages((prevMessages) => [...prevMessages, newUserMessage]);
    setIsLoading(true);

    try {
      const aiResponse = await askAI(text, story);
      const newAiMessage: TMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        timestamp: Date.now(),
      };
      setMessages((prevMessages) => [...prevMessages, newAiMessage]);
    } catch {
      const errorMessage: TMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'AI 暂时无法回答，请稍后再试。',
        timestamp: Date.now(),
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndGame = () => {
    if (window.confirm('确定要结束游戏并返回首页吗？')) {
      navigate('/');
    }
  };

  const handleViewResult = () => {
    navigate('/result', {
      state: {
        storyId: story.id,
        story: story,
      },
    });
  };

  return (
    <div className="bg-slate-900 text-white flex min-h-[100dvh] flex-col items-center px-3 pb-3 pt-3 sm:px-8 sm:pb-8 sm:pt-8">
      <div className="w-full max-w-2xl flex flex-1 min-h-0 flex-col">
        <div className="shrink-0">
          <StoryInfo story={story} />
        </div>

        <div className="flex-1 min-h-0">
          <ChatBox messages={messages} onSendMessage={onSendMessage} isLoading={isLoading} />
        </div>

        <div className="mt-3 w-full rounded-lg bg-slate-800 p-3 shadow-xl sm:mt-6 sm:p-4">
          <div className="flex gap-3 sm:gap-4">
            <button
              onClick={handleViewResult}
              className="flex-1 min-h-12 rounded-lg bg-red-600 px-5 py-3 text-base font-semibold text-white transition-colors duration-300 active:scale-[0.99] hover:bg-red-700 sm:px-6 sm:text-lg"
            >
              查看汤底
            </button>
            <button
              onClick={handleEndGame}
              className="flex-1 min-h-12 rounded-lg bg-gray-600 px-5 py-3 text-base font-semibold text-white transition-colors duration-300 active:scale-[0.99] hover:bg-gray-700 sm:px-6 sm:text-lg"
            >
              结束游戏
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Game;
