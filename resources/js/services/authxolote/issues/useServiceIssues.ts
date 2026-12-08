import { ApisEnum } from '@/configs/apisEnum'
import { useGET } from '@/hooks/useApi'
import { IPaginate } from '@/interfaces/IPaginate'
import { IIssue, IIssueDetail } from '@/interfaces/models/Issue/IIssue'

const url = '/api/v1/issues'
const urlLogin = ApisEnum.BaseLogin

export const useServiceIndexIssues = ({ page = 1, limit = 100 }: { page?: number; limit?: number } = {}) => {
  return useGET<IPaginate<IIssue>>({
    url,
    customHost: urlLogin,
    filters: {
      page,
      limit,
      order_by: 'last_seen_at',
      order: 'desc'
    }
  })
}

export const useServiceShowIssue = (id: string, enabled = true) => {
  return useGET<IIssueDetail>({ url: `${url}/${id}`, customHost: urlLogin, enabled })
}
