import { type FC, type KeyboardEvent, useState, useRef, useEffect } from 'react';
import type { TMessage } from '../types';
import Message from './Message'; // 导入 Message 组件

interface ChatBoxProps {
  messages: TMessage[];
  onSendMessage: (text: string) => void;
  isLoading?: boolean;
}

const ChatBox: FC<ChatBoxProps> = ({ messages, onSendMessage, isLoading = false }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = () => {
    if (inputValue.trim() && !isLoading) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-slate-800 rounded-lg shadow-lg p-3 sm:p-4">
      {/* 消息列表区域 */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-1">
        {messages.length === 0 && !isLoading ? (
          <div className="flex justify-center items-center h-full text-gray-400 text-base sm:text-lg">
            开始提问吧！
          </div>
        ) : (
          messages.map((msg) => (
            <Message key={msg.id} message={msg} />
          ))
        )}
        {isLoading && (
          <div className="flex items-start mb-4 animate-fade-in justify-start">
            <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center rounded-full text-lg mr-2">
              🤖
            </div>
            <div className="px-4 py-3 rounded-lg max-w-xs break-words bg-slate-700/60 border border-amber-400/20 text-amber-200">
              <span className="text-sm tracking-wide">AI 思考中</span>
              <span className="ml-1 inline-block animate-pulse">…</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} /> {/* 用于滚动到底部 */}
      </div>

      {/* 输入框和发送按钮 */}
      <div className="mt-3 flex gap-2 bg-slate-800/95 pt-2 [padding-bottom:calc(env(safe-area-inset-bottom)+0.75rem)]">
        <input
          type="text"
          className="flex-1 rounded-lg bg-slate-700 text-white border border-slate-600 px-4 py-3 text-base
                     focus:outline-none focus:border-amber-400"
          placeholder={isLoading ? "AI 思考中…" : "输入你的问题..."}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading}
        />
        <button
          className={`min-h-12 rounded-lg px-5 py-3 font-semibold text-base transition-colors duration-300 active:scale-[0.99]
                      ${isLoading ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-amber-400 text-slate-900 hover:bg-amber-500'}`}
          onClick={handleSend}
          disabled={isLoading}
        >
          发送
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
