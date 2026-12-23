> [!definicao]
>
> **File storage** é onde os arquivos ficam depois do upload. O banco guarda só o **endereço** e os dados do arquivo, não o arquivo.

O recebimento está em [Upload de arquivos](/conceitos/upload-de-arquivos-no-nestjs). Aqui, o assunto é guardar e entregar.

## Local ou S3?

| | Pasta local | S3 e compatíveis |
| --- | --- | --- |
| **Novo deploy em contêiner** | Os arquivos somem | Continuam lá |
| **Várias instâncias** | Cada uma tem os seus | Todas veem os mesmos |
| **Custo** | O do disco | Por uso |
| **Bom para** | Desenvolvimento e testes | Produção |

Cloudflare R2 e MinIO usam a mesma API do S3.

## Uma API para os dois

O pacote oficial `@nestjs/storage` dá a mesma interface para a pasta local e para o S3. Só a configuração muda:

```bash
npm i @nestjs/storage
```

```ts storage.config.ts
import { LocalDisk, S3Disk, type StorageModuleOptions } from '@nestjs/storage';

export function storageOptions(): StorageModuleOptions {
  if (process.env.STORAGE_DRIVER === 's3') {
    // As credenciais vêm de AWS_ACCESS_KEY_ID e AWS_SECRET_ACCESS_KEY
    return {
      disks: {
        private: new S3Disk({
          bucket: process.env.S3_BUCKET!,
          region: process.env.AWS_REGION,
          endpoint: process.env.S3_ENDPOINT, // só para R2, MinIO e similares
          forcePathStyle: process.env.S3_PATH_STYLE === 'true', // MinIO
        }),
      },
    };
  }

  return {
    disks: {
      private: new LocalDisk({
        root: 'storage/private',
        signedUrls: {
          baseUrl: 'http://localhost:3000/files',
          keys: [process.env.STORAGE_SIGNING_KEY!], // mínimo de 32 caracteres
        },
      }),
    },
  };
}
```

```ts app.module.ts
import { Module } from '@nestjs/common';
import { StorageModule } from '@nestjs/storage';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { FilesController } from './files.controller';
import { storageOptions } from './storage.config';

@Module({
  imports: [StorageModule.forRootAsync({ useFactory: storageOptions })],
  controllers: [DocumentsController, FilesController],
  providers: [DocumentsService],
})
export class AppModule {}
```

## URL pré-assinada

É um link temporário para **um** arquivo. Quem tem o link acessa, sem login, até ele expirar.

> [!analogia] O ingresso
>
> Vale para um show, em um dia. Quem estiver com ele na mão entra.

```animacao
url-assinada
```

```ts documents.service.ts
import { randomUUID } from 'node:crypto';
import { BadRequestException, Injectable } from '@nestjs/common';
import { StorageDisk } from '@nestjs/storage';

const MAX_SIZE = 10 * 1024 * 1024;

@Injectable()
export class DocumentsService {
  constructor(private readonly disk: StorageDisk) {}

  // Baixar: link de 5 minutos
  async downloadUrl(userId: string, documentId: string) {
    const url = await this.disk.signedUrl(`documents/${userId}/${documentId}.pdf`, {
      expiresIn: '5m',
      filename: 'documento.pdf',
    });
    return { url };
  }

  // Enviar: o cliente manda direto para o storage
  async createUpload(userId: string, size: number) {
    if (!Number.isInteger(size) || size < 1 || size > MAX_SIZE) {
      throw new BadRequestException('O arquivo deve ter até 10 MB');
    }

    const documentId = randomUUID();
    const upload = await this.disk.signedUpload(`documents/${userId}/${documentId}.pdf`, {
      contentType: 'application/pdf',
      contentLength: size,
      expiresIn: '10m',
    });
    return { documentId, ...upload };
  }
}
```

```ts documents.controller.ts
import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { CurrentUser } from './current-user.decorator';
import { DocumentsService } from './documents.service';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('uploads')
  createUpload(@CurrentUser() userId: string, @Body('size') size: number) {
    return this.documentsService.createUpload(userId, size);
  }

  @Get(':id/url')
  downloadUrl(@CurrentUser() userId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.documentsService.downloadUrl(userId, id);
  }
}
```

```ts files.controller.ts
import { Controller, Get, Put, Req, Res } from '@nestjs/common';
import { receiveSignedUpload, serveSignedUrl, StorageDisk } from '@nestjs/storage';
import type { Request, Response } from 'express';

// Só para a pasta local: faz o papel do S3 em desenvolvimento
@Controller('files')
export class FilesController {
  constructor(private readonly disk: StorageDisk) {}

  @Get()
  download(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return serveSignedUrl(this.disk, { req, res });
  }

  @Put()
  upload(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return receiveSignedUpload(this.disk, { req, res });
  }
}
```

O `@CurrentUser()` é um decorator seu, que devolve o usuário logado. Como o `userId` vem do login, e não da URL, ninguém pede o link do arquivo de outra pessoa.

O cliente recebe a `url`, o `method` e os `headers`, e envia o arquivo assim:

```ts
const { url, method, headers } = upload;
await fetch(url, { method, headers, body: file });
```

A assinatura inclui o tipo e o tamanho declarados. Um arquivo de outro tamanho é recusado com 403.

> [!atencao] O tipo declarado ainda é promessa do cliente
>
> Depois do envio, leia o começo do arquivo e confira o conteúdo antes de liberar para outras pessoas.

## Público ou privado?

### Privado

Contrato, nota fiscal, documento. Sempre por URL assinada, com prazo curto.

### Público

Foto de produto, logo. Bucket separado, com uma CDN na frente e link fixo.

---

> [!sim] Use buckets separados
>
> Misturar os dois no mesmo lugar é como um arquivo privado vira público por descuido.

## Erros comuns

### 1. Guardar a URL assinada no banco

Ela expira. Guarde a chave, como `documents/7/abc.pdf`, e gere o link na hora.

### 2. Link com prazo longo

Não dá para cancelar um link assinado. Cinco minutos bastam para um clique.

### 3. Esquecer o CORS do bucket

O envio direto do navegador é bloqueado. Libere `PUT` para o endereço do seu site.

### 4. Deixar envios abandonados

Crie uma regra no bucket que apague o que nunca foi confirmado.
