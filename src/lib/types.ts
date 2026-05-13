export interface Work {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  link?: string;
  createdAt: string;
}

export interface Profile {
  fullName: string;
  role: string;
  bio: string;
  skills: string[];
  contacts: {
    email: string;
    github: string;
    telegram?: string;
  };
}

/** Вложение к заявке (ТЗ и т.п.). */
export interface FeedbackAttachment {
  url: string;
  storedName: string;
  originalName: string;
  mime: string;
  size: number;
}

/** Заявка на сотрудничество с сайта. */
export interface FeedbackRequest {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  messenger?: string;
  proposal: string;
  budget: string;
  attachments: FeedbackAttachment[];
  /** Обработана / в архиве выполненных */
  completed: boolean;
}
