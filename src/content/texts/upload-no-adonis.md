> [!definicao]
>
> **Upload** é o envio de um arquivo do navegador para o servidor. O Adonis recebe o arquivo, deixa em uma pasta temporária e entrega a você um objeto com nome, tamanho e tipo. Guardar é decisão sua.

> [!analogia] A foto 3x4
>
> No balcão do documento, a foto tem regra: tamanho certo, fundo branco, sem óculos. O atendente **olha a foto**, e não o que você diz dela. Se serve, ele cola na ficha e escreve atrás o **número do processo**, não “eu na praia.jpg”.

```animacao
foto-3x4-adonisjs
```

## A regra

O arquivo entra no [validador](/conceitos/validacao-no-adonis) junto com os outros campos:

```ts app/validators/foto.ts
import vine from '@vinejs/vine'

export const fotoValidator = vine.create({
  legenda: vine.string().maxLength(80),
  foto: vine.file({ size: '2mb', extnames: ['jpg', 'jpeg', 'png'] }),
})
```

## Receber e guardar

```ts app/controllers/fotos_controller.ts
import { randomUUID } from 'node:crypto'
import { fotoValidator } from '#validators/foto'
import type { HttpContext } from '@adonisjs/core/http'

export default class FotosController {
  async store({ request, response }: HttpContext) {
    const { foto, legenda } = await request.validateUsing(fotoValidator)

    const chave = `quartos/${randomUUID()}.${foto.extname}`
    await foto.moveToDisk(chave)

    return response.created({ chave, legenda, tamanho: foto.size })
  }
}
```

```ts start/routes.ts
router.post('/fotos', [controllers.Fotos, 'store'])
```

O `moveToDisk` vem do pacote [Drive](/conceitos/drive-no-adonis). No banco, guarde só a **chave**, que é o caminho, e nunca o arquivo.

## Enviar

No formulário, o `enctype` é obrigatório. Sem ele, o navegador manda só o **nome** do arquivo:

```html
<form method="POST" action="/fotos" enctype="multipart/form-data">
  <input name="legenda">
  <input name="foto" type="file" accept="image/png, image/jpeg">
  <button>Enviar</button>
</form>
```

Aqui, três envios. O `disfarce.jpg` é um PDF que alguém renomeou:

```bash
for ARQ in quarto.png disfarce.jpg enorme.png; do
  echo "== $ARQ"
  curl http://localhost:3333/fotos -F legenda=Varanda -F foto=@$ARQ |
    node -p 'const r = JSON.parse(require("fs").readFileSync(0)); r.errors?.[0].message ?? r'
done
```

```text Saída
== quarto.png
{
  chave: 'quartos/5b0c….png',
  legenda: 'Varanda',
  tamanho: 70
}
== disfarce.jpg
Invalid file extension pdf. Only jpg, jpeg, png are allowed
== enorme.png
File size should be less than 2MB
```

O PDF foi descoberto. O Adonis lê os primeiros bytes, que são uma assinatura do formato, e ignora o nome. Nem todo tipo tem assinatura: `csv`, `txt` e `svg` passam pela extensão mesmo.

## Os três limites

| Limite | Onde | Para quê |
| --- | --- | --- |
| Do pedido inteiro, 20 MB | `multipart.limit`, em `config/bodyparser.ts` | Cortar cedo o que é absurdo |
| De cada arquivo | `size`, no validador | A regra do campo |
| Do proxy | No [Nginx](/conceitos/nginx-como-proxy-reverso) ou na hospedagem | Se for menor, o pedido nem chega |

Um 413 que não aparece no seu log quase sempre vem do proxy.

## Vários arquivos

Use `vine.array(vine.file({ ... })).maxLength(5)` e percorra a lista. No formulário, o nome do campo termina em colchetes: `fotos[]`, com `multiple`.

> [!nao] O nome do usuário
>
> `../../config.js` também é um nome de arquivo. Gere o seu, com `randomUUID`, e use a `extname` que o Adonis **descobriu**. Se precisar mostrar o nome original, guarde o `clientName` no banco, como texto.

> [!nao] SVG é um programa
>
> Um arquivo SVG pode ter script dentro. Aberto no seu domínio, ele roda como se fosse seu. Não aceite SVG de estranhos, ou sirva os envios de outro domínio.

> [!sim] Trabalho pesado fica para depois
>
> Reduzir a foto e gerar miniaturas pode levar segundos. Guarde o original, responda, e deixe o resto para uma [fila](/conceitos/filas-no-adonis).

> [!atencao] Arquivo grande nem precisa passar por você
>
> Para vídeos, o navegador pode mandar **direto** ao serviço de armazenamento, com um endereço assinado e com prazo. O Drive cria esse endereço com `getSignedUploadUrl`. O seu servidor só autoriza.
