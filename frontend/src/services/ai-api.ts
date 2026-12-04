import { protectedRequest } from '@/services/auth-api.js'
import type {
  AiGeneration,
  ApprovedRequirements,
  GenerateRequest,
  ApproveRequest,
} from '@/types/ai.ts'
const root = (projectId: string) => `/api/projects/${projectId}/ai`
const get = async <T>(path: string): Promise<T> =>
  (await protectedRequest(path, 'GET', undefined, 30000)).data
const post = async (path: string, body: object, timeoutMs?: number): Promise<AiGeneration> =>
  (await protectedRequest(path, 'POST', body, timeoutMs || 30000)).data
export const aiApi = {
  capabilities: (id: string) =>
    get<{ configured: boolean; provider: string; model: string }>(`${root(id)}/capabilities`),
  history: (id: string) => get<AiGeneration[]>(`${root(id)}/generations`),
  item: (id: string, generationId: string) =>
    get<AiGeneration>(`${root(id)}/generations/${generationId}`),
  byRequest: (id: string, requestId: string) =>
    get<AiGeneration>(`${root(id)}/generations/by-request/${requestId}`),
  generate: (id: string, body: GenerateRequest) => post(`${root(id)}/generations`, body, 160000),
  approve: (id: string, generationId: string, body: ApproveRequest) =>
    post(`${root(id)}/generations/${generationId}/approve`, body),
  reject: (id: string, generationId: string, expectedVersion: number) =>
    post(`${root(id)}/generations/${generationId}/reject`, { expectedVersion }),
  requirements: (id: string) => get<ApprovedRequirements[]>(`${root(id)}/requirements`),
}
