export interface ProjectDocument {
  id: string
  fileName: string
  fileType: string
  fileSize: number
  uploadedBy: string
  uploadedAt: string
  processingStatus: 'Queued' | 'Processing' | 'Ready' | 'Failed'
  chunkCount: number
  errorMessage: string | null
  needsReprocess: boolean
  canDelete: boolean
  canReprocess: boolean
  version: number
}
export interface Citation {
  documentId: string
  chunkId: string
  fileName: string
  pageNumber: number | null
  section: string | null
  excerpt: string
}
export interface KnowledgeMessage {
  id: string
  role: 'User' | 'Assistant'
  content: string
  createdAt: string
  hasEnoughContext: boolean
  citations: Citation[]
}
export interface Conversation {
  id: string
  title: string
  updatedAt: string
  busy: boolean
  version: number
}
export interface ConversationDetails {
  conversation: Conversation
  messages: KnowledgeMessage[]
}
export interface KnowledgeCapabilities {
  embeddingsConfigured: boolean
  llmConfigured: boolean
  embeddingModel: string
  dimensions: number
}
