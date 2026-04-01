import { type FC, useEffect, useState } from 'react';
import type { TMessage } from '../types'; // 假设 TMessage 在 ../types/index.ts

interface MessageProps {
  message: TMessage;
}

const Message: FC<MessageProps> = ({ message }) => {
  const [isVisible, setIsVisible] = useState(false);
  const isUser = message.role === 'user';

  const avatar = isUser ? '👤' : '🤖';
  const messageBg = isUser ? 'bg-blue-500' : 'bg-gray-700';
  const messageAlign = isUser ? 'justify-end' : 'justify-start';
  const avatarMargin = isUser ? 'ml-2' : 'mr-2'; // 用户消息头像在右，AI消息头像在左

  const formattedTime = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  useEffect(() => {
    const id = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div
      className={`flex items-start mb-4 ${messageAlign} transition-all duration-200 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'
      }`}
    >
      {!isUser && ( // AI 消息时，头像在左
        <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full text-lg ${avatarMargin}`}>
          {avatar}
        </div>
      )}
      <div className={`p-3 rounded-lg max-w-xs break-words text-white ${messageBg}`}>
        <p className="text-sm sm:text-base">{message.content}</p>
        {formattedTime && <span className="text-xs text-gray-300 mt-1 block text-right">{formattedTime}</span>}
      </div>
      {isUser && ( // 用户消息时，头像在右
        <div className={`w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full text-lg ${avatarMargin}`}>
          {avatar}
        </div>
      )}
    </div>
  );
};

export default Message;
