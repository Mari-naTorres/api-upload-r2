import { exportUploads } from "@/app/functions/export-uploads";
import { getUploads } from "@/app/functions/get-uploads";
import { uploadImage } from "@/app/functions/upload-image";
import { db } from "@/infra/db";
import { schema } from "@/infra/db/schemas";
import { isRight, unwrapEither } from "@/shared/either";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from 'zod'

export const exportuploadsRoute: FastifyPluginAsyncZod = async server => {
    server.post(
    '/uploads/exports', 
    {
        schema: {
          summary: 'Export uploads',
          tags: ['uploads'], 
          querystring: z.object ({
            searchQuery: z.string().optional(),
          }),  
          response: {
            200: z.object({ 
                reportUrl: z.string(),
            }), 
          },   
        },
      }, 
      async (request, reply) => { 
        const { searchQuery } = request.query
                
        const result = await exportUploads({
            searchQuery, })

         const { reportUrl } = unwrapEither(result)

         return reply.status(200).send({ reportUrl })
        }
    )
}
