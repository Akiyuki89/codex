> [!definicao]
>
> O **Multer** é o middleware que lê pedidos com **arquivos** (o formato `multipart/form-data`). Ele guarda o arquivo no disco ou na memória e põe as informações em **`req.file`**. Os campos de texto continuam em `req.body`.

> [!analogia] A doca de carga
>
> O caminhão encosta na doca. Alguém confere o **tamanho** da caixa, **abre** para ver se é mesmo o que a nota diz e cola uma **etiqueta nova** com o número do depósito. Ninguém guarda uma caixa só porque a nota diz “flores”.

```animacao
doca-de-carga-express
```

## Instalar

```bash
npm install multer
npm install --save-dev @types/multer
```

## Receber a capa de um livro

```ts upload.ts
import { randomUUID } from 'node:crypto'
import multer from 'multer'

const TIPOS = new Map([
  ['image/png', '.png'],
  ['image/jpeg', '.jpg'],
])

export const upload = multer({
  storage: multer.diskStorage({
    destination: 'guardados/capas',
    filename: (req, file, pronto) => {
      pronto(null, randomUUID() + TIPOS.get(file.mimetype))
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, pronto) => {
    pronto(null, TIPOS.has(file.mimetype))
  },
})
```

- **`destination`** é a pasta. O Multer a cria se não existir.
- **`filename`** sorteia um nome. O original pode se repetir ou tentar truques com `../`.
- **`limits`** é obrigatório na prática: sem ele, **não há limite** de tamanho.
- **`fileFilter`** recusa tipos fora da lista. O arquivo recusado é ignorado, sem erro.

```ts app.ts
import { open, unlink } from 'node:fs/promises'
import express from 'express'
import { upload } from './upload.ts'

const app = express()

async function pareceImagem(caminho: string): Promise<boolean> {
  const arquivo = await open(caminho)
  try {
    const { buffer } = await arquivo.read(Buffer.alloc(8), 0, 8, 0)
    const inicio = buffer.toString('hex')
    return inicio === '89504e470d0a1a0a' || inicio.startsWith('ffd8ff')
  } finally {
    await arquivo.close()
  }
}

app.post('/livros/:id/capa', upload.single('capa'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ erro: 'Envie uma imagem PNG ou JPEG no campo capa' })
    return
  }
  if (!(await pareceImagem(req.file.path))) {
    await unlink(req.file.path)
    res.status(400).json({ erro: 'O conteúdo não é uma imagem' })
    return
  }
  res.status(201).json({ arquivo: req.file.filename, bytes: req.file.size })
})

app.listen(3000)
```

O texto em `single('capa')` é o **`name`** do campo no formulário. Na página, o formulário precisa de `enctype="multipart/form-data"`.

```bash
curl http://localhost:3000/livros/7/capa -F 'capa=@capa.png'
curl http://localhost:3000/livros/7/capa -F 'capa=@falsa.png'
```

```json Resposta
{"arquivo":"bdbe66b4-b363-45f1-b58d-8bedb17435b6.png","bytes":70}
{"erro":"O conteúdo não é uma imagem"}
```

O `falsa.png` era um texto com o nome trocado. O `mimetype` dizia `image/png`, porque quem preenche isso é **o cliente**. Os primeiros bytes contaram a verdade.

## Arquivo grande demais

O Multer interrompe e chama o tratador de erros com um código:

```bash
curl -i http://localhost:3000/livros/7/capa -F 'capa=@enorme.png'
```

```http Resposta resumida
HTTP/1.1 500 Internal Server Error
<pre>MulterError: File too large</pre>
```

O status 500 está errado: a culpa é de quem enviou. No seu [tratador de erros](/conceitos/formato-de-erro-no-express), confira `erro instanceof multer.MulterError` e responda **413** quando o código for `LIMIT_FILE_SIZE`.

## Onde guardar

| Lugar | Bom para | Cuidado |
| --- | --- | --- |
| Pasta do servidor | Um servidor só | Some se a máquina for trocada |
| Memória (`memoryStorage`) | Arquivo pequeno que segue adiante | Muitos juntos enchem a memória |
| Serviço de arquivos, como o [S3](/conceitos/amazon-s3) | Vários servidores | Grave só o endereço no banco |

> [!nao] Guardar dentro da pasta public
>
> Alguém envia um `.html` com um script, e o seu site passa a servi-lo com o seu endereço. Guarde fora e [entregue por uma rota](/conceitos/enviar-arquivos-no-express).

> [!atencao] Só na rota
>
> Nunca use `app.use(upload.any())`. Qualquer endereço do site aceitaria arquivos, e ninguém os apagaria.
