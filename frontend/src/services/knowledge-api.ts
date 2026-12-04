import { protectedRequest } from '@/services/auth-api.js'
import type {
  ProjectDocument,
  Conversation,
  ConversationDetails,
  KnowledgeCapabilities,
} from '@/types/knowledge.ts'

const root = (id: string) => `/api/projects/${id}/knowledge`
async function data<T>(path: string, method = 'GET', body?: object, timeout = 30000): Promise<T> {
  return (await protectedRequest(path, method, body, timeout)).data
}
export const knowledgeApi = {
  capabilities: (id: string) => data<KnowledgeCapabilities>(`${root(id)}/capabilities`),
  documents: (id: string) => data<ProjectDocument[]>(`${root(id)}/documents`),
  upload: (id: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return data<ProjectDocument>(`${root(id)}/documents`, 'POST', form, 60000)
  },
  reprocess: (id: string, document: ProjectDocument) =>
    data<ProjectDocument>(`${root(id)}/documents/${document.id}/reprocess`, 'POST', {
      expectedVersion: document.version,
    }),
  delete: (id: string, document: ProjectDocument) =>
    data(`${root(id)}/documents/${document.id}`, 'DELETE', {
      expectedVersion: document.version,
      confirmationName: document.fileName,
    }),
  download: async (id: string, documentId: string): Promise<Blob> =>
    protectedRequest(
      `${root(id)}/documents/${documentId}/download`,
      'GET',
      undefined,
      30000,
      'blob',
    ),
  conversations: (id: string) => data<Conversation[]>(`${root(id)}/conversations`),
  conversation: (id: string, conversationId: string) =>
    data<ConversationDetails>(`${root(id)}/conversations/${conversationId}`),
  ask: (id: string, question: string, conversation?: Conversation) =>
    data<ConversationDetails>(
      `${root(id)}/questions`,
      'POST',
      {
        question,
        conversationId: conversation?.id ?? null,
        expectedVersion: conversation?.version ?? 0,
        clientRequestId: crypto.randomUUID(),
      },
      240000,
    ),
  clear: (id: string, conversation: Conversation) =>
    data(`${root(id)}/conversations/${conversation.id}`, 'DELETE', {
      expectedVersion: conversation.version,
      confirmClear: true,
    }),
}
