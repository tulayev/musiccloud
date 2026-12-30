export interface ChatComment {
    id: number
    body: string
    username: string
    displayName: string
    image: string | null
    createdAtUtc: string
}
