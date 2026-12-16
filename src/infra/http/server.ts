import { fastifyCors } from "@fastify/cors";
import fastifyMultipart from "@fastify/multipart";
import fastifySwagger from "@fastify/swagger";
import { fastifySwaggerUi } from '@fastify/swagger-ui'
import { fastify } from "fastify";
/*import { env } from "node:process"; */
import { 
  hasZodFastifySchemaValidationErrors, 
  serializerCompiler, 
  validatorCompiler, 
} from "fastify-type-provider-zod" 
import { uploadImageRoute } from "./routes/upload-image"
import { transformSwaggerSchema } from "./routes/transform-swagger-schema"
import { getuploadsRoute } from "./routes/get-uploads";
import { exportuploadsRoute } from "./routes/export-uploads";

const server = fastify()

server.setValidatorCompiler(validatorCompiler)
server.setSerializerCompiler(serializerCompiler)

server.setErrorHandler((error, request, reply) => {
  if  (hasZodFastifySchemaValidationErrors(error)) {
    return reply.status(400).send ({
        message: 'Validation error.',
        issues: error.validation,
    })
  }  

  // Envia o erro para alguma ferramenta de observabilidade (ex: Sentry/Datadog/Grafana/Otel)

console.error(error)

return reply.status(500).send({ message: 'Internal server error.' })

})

server.register(fastifyCors, { origin: '*' })

server.register(fastifyMultipart)
server.register(fastifySwagger, {
  openapi: {  //o openapi é um padrão do swagger que tem + features    
    info: {
      title: 'Upload Server',  //aqui no title vai o nome do meu projeto
      version: '1.0.0',  //é a versão do projeto, não a do openapi
    },
  }, 
  transform: transformSwaggerSchema,
})

server.register( fastifySwaggerUi, {
  routePrefix: '/docs',
})

server.register(uploadImageRoute)
server.register(getuploadsRoute)
server.register(exportuploadsRoute)


server.listen({ port: 3333, host: '0.0.0.0' }).then(() => {
    console.log('HTTP server running!')
}) 

