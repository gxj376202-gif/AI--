export type TStory = {
  id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  surface: string;
  bottom: string;
};

export type TMessage = {
  id: string;
  role: 'user' | 'assistant';
    content: string;
  timestamp: number;
};