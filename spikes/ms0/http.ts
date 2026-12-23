export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>

export const defaultFetch: FetchLike = (input, init) => fetch(input, init)
