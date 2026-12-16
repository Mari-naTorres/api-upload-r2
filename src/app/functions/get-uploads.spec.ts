import { describe, expect, it } from 'vitest'
import { getUploads } from './get-uploads'
import { makeUpload } from '@/test/factories/make-upload'
import { randomUUID } from 'node:crypto'
import { isRight, unwrapEither } from '@/shared/either'
import dayjs from 'dayjs'


describe('get uploads', () => {
  it('should be able to get uploads', async () => {
const namePattern = randomUUID()

   const upload1 = await makeUpload({ name: `${namePattern}-1.webp` })
   const upload2 = await makeUpload({ name: `${namePattern}-2.webp` })
   const upload3 = await makeUpload({ name: `${namePattern}-3.webp` })
   const upload4 = await makeUpload({ name: `${namePattern}-4.webp` })
   const upload5 = await makeUpload({ name: `${namePattern}-5.webp` })
   
   const sut = await getUploads({
    searchQuery: namePattern,
    })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).total).toEqual(5)
    expect(unwrapEither(sut).uploads).toEqual([
        expect.objectContaining({ id: upload5.id }),
        expect.objectContaining({ id: upload4.id }),
        expect.objectContaining({ id: upload3.id }),
        expect.objectContaining({ id: upload2.id }),
        expect.objectContaining({ id: upload1.id }),
    ])   
  })


  //testes

it('should be able to get paginated uploads', async () => {
 const namePattern = randomUUID()

   const upload1 = await makeUpload({ name: `${namePattern}-1.webp` })
   const upload2 = await makeUpload({ name: `${namePattern}-2.webp` })
   const upload3 = await makeUpload({ name: `${namePattern}-3.webp` })
   const upload4 = await makeUpload({ name: `${namePattern}-4.webp` })
   const upload5 = await makeUpload({ name: `${namePattern}-5.webp` })
   
   //teste 1
   let sut = await getUploads({
       searchQuery: namePattern,
    page: 1,
    pageSize: 3,
    })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).total).toEqual(5)
    expect(unwrapEither(sut).uploads).toEqual([
        expect.objectContaining({ id: upload5.id }),
        expect.objectContaining({ id: upload4.id }),
        expect.objectContaining({ id: upload3.id }),
    ]) 


    //teste 2
    sut = await getUploads({
    searchQuery: namePattern,
    page: 2,
    pageSize: 3,
    })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).total).toEqual(5)
    expect(unwrapEither(sut).uploads).toEqual([
        expect.objectContaining({ id: upload2.id }),
        expect.objectContaining({ id: upload1.id }),
        
    ])  
  })

  //testar a ordenação
  it('should be able to get sorted uploads', async () => {
const namePattern = randomUUID()

   const upload1 = await makeUpload({ 
    name: `${namePattern}-1.webp`, 
    createdAt: new Date(),
  })

   const upload2 = await makeUpload({ 
    name: `${namePattern}-2.webp`, 
    createdAt: dayjs().subtract(1, 'days').toDate(),
  })

   const upload3 = await makeUpload({ 
    name: `${namePattern}-3.webp`, 
    createdAt: dayjs().subtract(2, 'days').toDate(),
  })

   const upload4 = await makeUpload({ 
    name: `${namePattern}-4.webp`, 
    createdAt: dayjs().subtract(3, 'days').toDate(),
  })

   const upload5 = await makeUpload({ 
    name: `${namePattern}-5.webp`, 
    createdAt: dayjs().subtract(4, 'days').toDate(),
  })
   
  //ordenação crescente
   let sut = await getUploads({
    searchQuery: namePattern,
    sortBy: 'createdAt',
    sortDirection: 'desc',
  })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).total).toEqual(5)
    expect(unwrapEither(sut).uploads).toEqual([
        expect.objectContaining({ id: upload1.id }),
        expect.objectContaining({ id: upload2.id }),
        expect.objectContaining({ id: upload3.id }),
        expect.objectContaining({ id: upload4.id }),
        expect.objectContaining({ id: upload5.id }),
    ])   

    //ordenação decrescente
    //mudamos o const do teste de ordenação crescente para let antes de criar este aqui(decrescente)
    sut = await getUploads({
    searchQuery: namePattern,
    sortBy: 'createdAt',
    sortDirection: 'asc',
  })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).total).toEqual(5)
    expect(unwrapEither(sut).uploads).toEqual([
        expect.objectContaining({ id: upload5.id }),
        expect.objectContaining({ id: upload4.id }),
        expect.objectContaining({ id: upload3.id }),
        expect.objectContaining({ id: upload2.id }),
        expect.objectContaining({ id: upload1.id }),
    ])   
  })
}) 

