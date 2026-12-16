import { db } from "@/infra/db";
import { schema } from "@/infra/db/schemas";
import { type Either, makeRight } from "@/shared/either";
import { Readable } from "node:stream";
import { z } from "zod";
import { InvalidFileFormat } from "./errors/invalid-file-format";
import { uploadFileToStorage } from "@/infra/storage/upload-file-to-storage";
import { ilike, asc, desc, count } from "drizzle-orm";

const getUploadsInput = z.object({
    searchQuery: z.string().optional(),
    sortBy: z.enum(['createdAt']).optional(),
    sortDirection: z.enum(['asc', 'desc']).optional(),
    page: z.number().optional().default(1),
    pageSize: z.number().optional().default(20),
})

type GetUploadsInput = z.input<typeof getUploadsInput>

type GetUploadsOutput = {
    uploads: {
        id: string
        name: string
        remoteKey: string
        remoteUrl: string
        createdAt: Date
    }[]
    total: number
}

export async function getUploads(input: GetUploadsInput

): Promise<Either<never, GetUploadsOutput>> {
    const {
        page,
        pageSize,
        searchQuery,
        sortBy,
        sortDirection,
    } = getUploadsInput.parse(input)

    const [uploads, [{total}] ] = await Promise.all([
        db
            .select({
                id: schema.uploads.id,
                name: schema.uploads.name,
                remoteKey: schema.uploads.remoteKey,
                remoteUrl: schema.uploads.remoteUrl,
                createdAt: schema.uploads.createdAt,
            })
            .from(schema.uploads)
            .where(
                searchQuery ? ilike(schema.uploads.name, `%${searchQuery}%`) : undefined,
            )
            .orderBy(fields => {
                if (sortBy && sortDirection === 'asc') {
                    return asc(fields[sortBy])
                }

                if (sortBy && sortDirection === 'desc') {
                    return desc(fields[sortBy])
                } //o desc mantém o arquivo mais recente sempre no topo da lista

                return desc(fields.id)
            })
            .offset((page - 1) * pageSize)
            .limit(pageSize),

        db
            .select({ total: count(schema.uploads.id) })
            .from(schema.uploads)
            .where(
                searchQuery ? ilike(schema.uploads.name, `%${searchQuery}%`) : undefined,
            )
    ])


    return makeRight({ uploads, total })
}

//paginação por offset (convencional), permite que eu pule da pág 1 para a pág 10, por ex, enquanto na cursor-based só posso ir pra próx pagina sempre 

// where(searchQuery) ? ilike (schema.uploads.name, `%${searchQuery}%` => o sinal de percentual usado em ambos os lados busca se 'contém', em qqr lugar da string, o searchQuery; se usado apenas no início '%${searchQuery}' iria pesquisar somente uploads que terminam com o searchQuery, e só no fim '${searchQuery`}%' busca somente os que começam com o searchQuery. Sem o percentual '${searcQuery}', busca apenas os que são exatamente iguais ao searchQuery.Neste caso, nem vale a pena usar o ilike. 
// ilike => insensitive like => faz a busca independente se o termo está maiúsculo ou minúsculo