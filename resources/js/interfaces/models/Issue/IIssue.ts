export interface IIssueContext {
  [key: string]: unknown
}

export interface IIssue {
  id: string
  code: string
  type: string
  severity: string
  message: string
  occurrences: number
  first_seen_at: string
  last_seen_at: string
  context: IIssueContext | null
  created_at: string
}

export interface IIssueDetail extends IIssue {
  exception: string | null
  file: string | null
  line: number | null
  trace: string | null
  updated_at: string
}
