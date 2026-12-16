import { db, pg } from "@/infra/db";
import { schema } from "@/infra/db/schemas";
import { type Either, makeRight } from "@/shared/either";
import { pipeline } from "node:stream/promises";
import { string, z } from "zod";
import { InvalidFileFormat } from "./errors/invalid-file-format";
import { uploadFileToStorage } from "@/infra/storage/upload-file-to-storage";
import { ilike, asc, desc, count } from "drizzle-orm";
import { stringify } from 'csv-stringify';
import { PassThrough, Transform, Writable } from "node:stream";


const exportUploadsInput = z.object({
    searchQuery: z.string().optional(), 
});

type ExportUploadsInput = z.input<typeof exportUploadsInput>

type ExportUploadsOutput = {
    reportUrl: string;
}

export async function exportUploads(
    input: ExportUploadsInput

): Promise<Either<never, ExportUploadsOutput>> {
    const {searchQuery } =  
    exportUploadsInput.parse(input);

    const { sql, params } = db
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
       ).toSQL()
   
    const cursor = pg.unsafe(sql, params as string[]).cursor(2)
    
    /*const csv = ''

    for await (const rows of cursor){
        console.log(rows)
    } */
    

    const csv = stringify({ 
      delimiter: ',',
      header: true,
      columns: [
        { key: 'id', header: 'ID'},
        { key: 'name', header: 'Name'},
        { key: 'remote_url', header: 'URL'},
        { key: 'created_at', header: 'Uploaded at'},
      ],
    });

   const uploadToStorageStream = new PassThrough()

   const convertToCSVPipeline = pipeline( 
      cursor,
      new Transform({
        objectMode: true, 
        transform(chunks: unknown[], encoding, callback) {
            for (const chunk of chunks) {
              this.push(chunk)
            }

            callback() 
        },
      }),
      csv,  
      uploadToStorageStream
    )

    //contentStream
      //onde vamos colocar a stream de escrita no Cloudflare R2
      
    const uploadToStorage = uploadFileToStorage({
        contentType: 'text/csv',
        folder: 'downloads',
        fileName: `${new Date().toISOString()}-uploads.csv`,
        contentStream: uploadToStorageStream,
    }) 

        
   const [{ url }] = await Promise.all([
        uploadToStorage,
        convertToCSVPipeline,     
    ]) 

    await convertToCSVPipeline

    return makeRight({ reportUrl: url })
}


//pipeline, dentro do contexto de streams,  é como se fosse uma linha de produção: vou ter uma entrada de dados, dps posso transf esses dados quantas x quiser e no final vou ter uma saída de dados. Porém, qdo passar os dados, cfme esses dados forem recebidos,já posso ir processando eles na linha de produção. 

//Pipeline sempre (geralmente) começa com: 1 readable, vários transform e no final devolve uma writable