import { Track } from './track'

export interface PlayListFormValues {
    id: string
    name: string
}

export interface PlayList extends PlayListFormValues {
    tracks: Track[]
}
