import { uploadImage } from "@/app/functions/upload-image";
import { db } from "@/infra/db";
import { schema } from "@/infra/db/schemas";
import { isRight, unwrapEither } from "@/shared/either";
import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { z } from 'zod'

export const uploadImageRoute: FastifyPluginAsyncZod = async server => {
    server.post('/uploads', 
      {
        schema: {
          summary: 'Upload an image',   //aqui vai o titulo da rota, o que ela faz, por ex
          tags: ['uploads'],
          consumes: ['multipart/form-data'],
          response: {
            201: z.null().describe('Image uploaded'),
            400: z.object({ message: z.string() }),
            
          },   
        },
      }, 
      async (request, reply) => { 
        const uploadedFile = await request.file({
          limits: {
            fileSize:1024 *1024 *2, //2mb
          },
        })

        if (!uploadedFile) {
          return reply.status(400).send({ message: 'File is required' })
        }

        const result = await uploadImage({
          fileName: uploadedFile.filename,
          contentType: uploadedFile.mimetype,
          contentStream: uploadedFile.file,
        })

        if (uploadedFile.file.truncated) {
          return reply.status(400).send({
            message: 'File size limit reached.', 
          }) // truncated = incompleto - aqui o if está configurado para exibir a mensagem quando o arquivo ultrapassar o limite de 2mb, ele vai ler o arquivo e quando chegar no limite ele para, então fica incompleto no Cloudflare e ele mesmo exclui em alguns dias.
        }

        if (isRight(result)) {
          
          console.log(unwrapEither(result))
          return reply.status(201).send(null) //adicionei o null para sumir o erro, o do professor só ficou vazio mesmo (mas sem erros)
        } 

        const error = unwrapEither(result) 

        switch (error.constructor.name) {
          case 'InvalidFileFormat':
            return reply.status(400).send({ message: error.message})
        }
      }
    )
}

//a função unwrap vai me devolver o erro (mostra quando passa o mouse em cima dela)