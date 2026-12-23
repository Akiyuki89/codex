> [!definicao]
>
> Upload é receber um arquivo em uma requisição `multipart/form-data`. No Nest com Express, quem lê esse formato é o **Multer**, usado por meio do `FileInterceptor`.

> [!analogia] Balde ou mangueira
>
> Carregar o arquivo inteiro na memória é encher um balde antes de usar a água. **Stream** é a mangueira: os dados passam aos poucos, e você nunca segura tudo de uma vez.

O pacote do Multer já vem com o Nest. Instale só os tipos:

```bash
npm i -D @types/multer
```

## Upload com validação

```ts avatar.controller.ts
import {
  Controller,
  FileTypeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

const FIVE_MB = 5 * 1024 * 1024;

@Controller('avatar')
export class AvatarController {
  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: FIVE_MB, files: 1 } }))
  upload(
    @UploadedFile(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: /^image\/(png|jpeg)$/ })],
      }),
    )
    file: Express.Multer.File,
  ) {
    return { size: file.size, type: file.mimetype };
  }
}
```

| Situação | Resposta |
| --- | --- |
| **Arquivo maior que o limite** | 413 |
| **Tipo não permitido** | 400 |
| **Nenhum arquivo enviado** | 400 |

- **`limits`:** interrompe a leitura quando o arquivo passa do tamanho.
- **`FileTypeValidator`:** olha os primeiros bytes do conteúdo, não a extensão.

> [!atencao] Por que não usar só o `MaxFileSizeValidator`?
>
> Ele roda depois que o arquivo inteiro já foi recebido. O `limits` corta no meio do caminho.

Para receber vários arquivos no mesmo campo, use `FilesInterceptor` com `@UploadedFiles()`.

## Onde o arquivo fica

| Destino | Como funciona | Quando usar |
| --- | --- | --- |
| **Memória** | É o padrão. O arquivo vem em `file.buffer`. | Arquivos pequenos |
| **Disco** | Grava aos poucos, com `diskStorage`. | Arquivos médios, em um servidor só |
| **Storage externo** | S3, GCS ou similar. | Produção com várias instâncias |

Dez pessoas enviando 100 MB ao mesmo tempo, em memória, são 1 GB de RAM. Em disco, o arquivo é gravado aos poucos:

```ts videos.controller.ts
import { randomUUID } from 'node:crypto';
import {
  Controller,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

const MAX_SIZE = 200 * 1024 * 1024; // 200 MB

const storage = diskStorage({
  destination: './uploads',
  // O nome é gerado pelo servidor, nunca pelo cliente
  filename: (_req, _file, done) => done(null, randomUUID()),
});

@Controller('videos')
export class VideosController {
  @Post()
  @UseInterceptors(FileInterceptor('file', { storage, limits: { fileSize: MAX_SIZE } }))
  upload(@UploadedFile(new ParseFilePipe()) file: Express.Multer.File) {
    return { id: file.filename, size: file.size };
  }
}
```

> [!atencao] Aqui o tipo ainda não foi conferido
>
> O `FileTypeValidator` lê o conteúdo da memória, e com `diskStorage` não há `buffer`. Confira o tipo depois, lendo o começo do arquivo salvo.

## Download com stream

Para devolver um arquivo sem carregá-lo inteiro, retorne um `StreamableFile`:

```ts reports.controller.ts
import { createReadStream } from 'node:fs';
import { join } from 'node:path';
import { Controller, Get, StreamableFile } from '@nestjs/common';

@Controller('reports')
export class ReportsController {
  @Get('monthly')
  download() {
    const stream = createReadStream(join(process.cwd(), 'reports', 'monthly.pdf'));

    return new StreamableFile(stream, {
      type: 'application/pdf',
      disposition: 'attachment; filename="relatorio.pdf"',
    });
  }
}
```

## Arquivo muito grande — nem passe pela API

Com uma **URL pré-assinada**, o cliente envia direto para o storage, e a sua API só autoriza:

```fluxo
Cliente pede permissão
API devolve a URL temporária
Cliente envia ao storage
API registra o arquivo
```

## Segurança

### 1. Não confie no nome

O `originalname` vem do cliente e pode conter algo como `../../`. Gere o seu e guarde o original só como texto.

### 2. Não confie no `mimetype`

Ele também vem do cliente. Confira o conteúdo.

### 3. Sempre defina limites

Sem `limits`, um único arquivo enorme pode derrubar o processo.

### 4. Separe do código

Não salve em uma pasta que o servidor executa ou publica sem controle.
