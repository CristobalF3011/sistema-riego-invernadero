import type { TableRow } from "@nuxt/ui"

export const createTableMeta = <T>() => ({
    class: {
        tr: (_row:TableRow<T>) => 'cursor-pointer hover:bg-brand-green/10 transition-colors'
    }
})