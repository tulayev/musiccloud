import { AppFile } from './file'

interface Uploader {
    username: string
    displayName: string
    bio?: string
    image?: string
}

export interface TrackFormValues {
    id: string
    title: string
    author: string
    genre: string
    posterId?: number
    audioId?: number
}

export interface Track {
    id: string
    title: string
    author: string
    genre: string | null
    uploader?: Uploader | null
    poster?: AppFile | null
    audio?: AppFile | null
}
