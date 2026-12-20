// User and Authentication Types
export type UserRole = 'student' | 'teacher' | 'admin'
export type SubscriptionPlan = 'free' | 'pro' | 'enterprise'
export type ThemeMode = 'dark' | 'light'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  profileImage?: string
  plan: SubscriptionPlan
  createdAt: Date
  updatedAt: Date
}

export interface AuthSession {
  user: User
  token: string
  expiresAt: Date
}

// Document Types
export interface Document {
  id: string
  userId: string
  title: string
  fileName: string
  subject: string
  chapter?: string
  uploadedAt: Date
  size: number
  pages: number
  vectorStoreId: string
  metadata: {
    author?: string
    version?: string
    tags?: string[]
  }
}

export interface DocumentChunk {
  id: string
  documentId: string
  content: string
  pageNumber: number
  chunkIndex: number
  embedding?: number[]
  metadata: Record<string, unknown>
}

// Chat and Conversation Types
export type ChatMode = 'explain' | 'exam' | 'summary' | 'quiz'

export interface Message {
  id: string
  conversationId: string
  role: 'user' | 'assistant'
  content: string
  mode?: ChatMode
  citations?: Citation[]
  createdAt: Date
}

export interface Conversation {
  id: string
  userId: string
  title: string
  createdAt: Date
  updatedAt: Date
  messages: Message[]
  documentIds: string[]
}

export interface Citation {
  documentId: string
  documentTitle: string
  pageNumber: number
  chunkIndex: number
  relevanceScore: number
  excerpt: string
}

// Quiz Types
export type QuestionType = 'mcq' | 'short' | 'essay'

export interface QuizQuestion {
  id: string
  quizId: string
  type: QuestionType
  question: string
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
  options?: string[]
  correctAnswer: string
  explanation: string
}

export interface Quiz {
  id: string
  userId: string
  title: string
  documentIds: string[]
  questions: QuizQuestion[]
  duration: number
  passingScore: number
  createdAt: Date
}

export interface QuizAttempt {
  id: string
  quizId: string
  userId: string
  answers: Record<string, string>
  score: number
  timeSpent: number
  completedAt: Date
  feedback: QuestionFeedback[]
}

export interface QuestionFeedback {
  questionId: string
  userAnswer: string
  correct: boolean
  explanation: string
}

// Analytics Types
export interface StudySession {
  id: string
  userId: string
  documentId?: string
  startedAt: Date
  endedAt: Date
  duration: number
  topicsReviewed: string[]
  questionsAsked: number
}

export interface TopicMastery {
  topic: string
  percentageCorrect: number
  questionsAttempted: number
  timeSpent: number
}

export interface AnalyticsData {
  userId: string
  totalStudyTime: number
  totalQuestionsAsked: number
  averageAccuracy: number
  topicMasteries: TopicMastery[]
  weeklyStudyData: DailyStudyData[]
  recentSessions: StudySession[]
}

export interface DailyStudyData {
  date: string
  minutes: number
  questionsAsked: number
}

// Study Plan Types
export interface StudyTask {
  id: string
  studyPlanId: string
  topic: string
  documentId?: string
  dueDate: Date
  completed: boolean
  priority: 'low' | 'medium' | 'high'
  estimatedMinutes: number
}

export interface StudyPlan {
  id: string
  userId: string
  week: number
  tasks: StudyTask[]
  generatedAt: Date
  adjustedBasedOn: string[]
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
