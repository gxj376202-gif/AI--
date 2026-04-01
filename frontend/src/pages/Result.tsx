import { useLocation, useNavigate } from 'react-router-dom';

const Result = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { story } = (location.state || {}) as { story?: { id: string; title: string; bottom?: string; answer?: string } };

  if (!story) {
    return <div className="min-h-screen bg-black text-white p-5 text-center">未找到故事内容</div>;
  }

  return (
    <div className="min-h-screen bg-black text-white p-5 flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-6">📝 汤底揭晓</h1>

      <div className="bg-gray-900 p-6 rounded-lg w-full max-w-2xl mb-8">
        <h2 className="text-xl font-semibold mb-3">{story.title}</h2>
        <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{story.bottom ?? story.answer ?? ''}</p>
      </div>

      <button
        onClick={() => navigate('/')}
        type="button"
        className="bg-blue-600 hover:bg-blue-500 text-white py-3 px-8 rounded-lg mb-4 w-full max-w-sm cursor-pointer touch-manipulation"
      >
        🏠 再来一局（回首页）
      </button>

      <button
        onClick={() => navigate(`/game/${story.id}`)}
        type="button"
        className="bg-gray-700 hover:bg-gray-600 text-white py-3 px-8 rounded-lg w-full max-w-sm cursor-pointer touch-manipulation"
      >
        🔄 重新玩这个故事
      </button>
    </div>
  );
};

export default Result;
