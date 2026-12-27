> [!definicao]
>
> Uma API publicada é uma **promessa**. Quem a usa escreveu código contando com aqueles nomes. **Versionar** é oferecer a forma nova **ao lado** da antiga, até todos mudarem.

> [!analogia] A linha de ônibus que muda de trajeto
>
> A prefeitura criou um trajeto melhor. Se trocar da noite para o dia, muita gente fica esperando **no ponto errado**. Então as **duas linhas** rodam juntas por um tempo, com um cartaz no ponto antigo: “esta linha acaba em junho”. Ninguém fica para trás.

```animacao
linha-de-onibus-express
```

## Quebra ou não quebra?

| Mudança | Quebra? |
| --- | --- |
| Acrescentar um campo na resposta | Não |
| Aceitar um campo novo e opcional | Não |
| Criar uma rota | Não |
| Tirar ou renomear um campo | **Sim** |
| Mudar o tipo: de texto para objeto | **Sim** |
| Tornar obrigatório o que era opcional | **Sim** |

Se a mudança está na metade de cima, **não crie versão**. Só publique.

## Duas versões lado a lado

A versão 1 devolvia o autor como texto. A 2 devolve um objeto.

```ts livros.servico.ts
export interface Livro {
  id: number
  titulo: string
  autor: { id: number; nome: string }
}

export async function buscarLivro(id: number): Promise<Livro> {
  return { id, titulo: 'Torto Arado', autor: { id: 3, nome: 'Itamar Vieira Junior' } }
}
```

```ts v1.ts
import { Router } from 'express'
import { buscarLivro } from './livros.servico.ts'

export const v1 = Router()

v1.use((req, res, next) => {
  res.set({
    Deprecation: '@1798761600', // desde 1º de janeiro de 2027
    Sunset: 'Wed, 30 Jun 2027 23:59:59 GMT',
    Link: '<https://biblioteca.example/docs/v2>; rel="deprecation"',
  })
  next()
})

v1.get('/livros/:id', async (req, res) => {
  const livro = await buscarLivro(Number(req.params.id))
  res.json({ ...livro, autor: livro.autor.nome })
})
```

```ts v2.ts
import { Router } from 'express'
import { buscarLivro } from './livros.servico.ts'

export const v2 = Router()

v2.get('/livros/:id', async (req, res) => {
  res.json(await buscarLivro(Number(req.params.id)))
})
```

```ts app.ts
import express from 'express'
import { v1 } from './v1.ts'
import { v2 } from './v2.ts'

const app = express()
app.use('/v1', v1)
app.use('/v2', v2)

app.listen(3000)
```

```bash
curl -i http://localhost:3000/v1/livros/7
curl http://localhost:3000/v2/livros/7
```

```http Resposta
HTTP/1.1 200 OK
Deprecation: @1798761600
Sunset: Wed, 30 Jun 2027 23:59:59 GMT
Link: <https://biblioteca.example/docs/v2>; rel="deprecation"
{"id":7,"titulo":"Torto Arado","autor":"Itamar Vieira Junior"}
{"id":7,"titulo":"Torto Arado","autor":{"id":3,"nome":"Itamar Vieira Junior"}}
```

As duas chamam o **mesmo serviço**. A versão 1 é só um **tradutor** na borda. Copiar o projeto inteiro para uma pasta `v2` faria cada defeito ser corrigido duas vezes.

- **`Deprecation`** avisa desde quando não se deve mais usar. O valor é uma data em segundos, com `@` na frente.
- **`Sunset`** avisa quando vai parar de funcionar.

## Onde pôr o número

| Lugar | Exemplo | Comentário |
| --- | --- | --- |
| Caminho | `/v2/livros` | O mais usado. Aparece no log e funciona no navegador |
| Cabeçalho | `Accept: application/vnd.biblioteca.v2+json` | O endereço não muda, mas é difícil de testar e de guardar em cache |
| Query | `/livros?versao=2` | Fácil de esquecer |

Para quase todo projeto, o **caminho** é a escolha certa.

## Aposentar a antiga

**Do aviso ao fim**

```fluxo
Publique a versão nova
Marque a antiga com Deprecation e Sunset
Conte quem ainda usa, por cliente
Avise essas pessoas diretamente
Na data, responda 410 com o endereço da nova
```

As [métricas](/conceitos/metricas-no-express) mostram quando o uso chegou a zero. Desligar no escuro é descobrir pelo telefone quem dependia dela.

> [!sim] Comece com /v1
>
> Custa nada no primeiro dia, e poupa uma discussão no segundo ano.

> [!nao] Uma versão nova a cada mudança
>
> Cada versão viva é código para manter e corrigir. Duas já dão trabalho. Se você está na `v9`, o problema é a pressa de publicar.

> [!atencao] Uma mudança em três passos
>
> Muitas quebras somem se você andar devagar: **acrescente** o campo novo, espere os clientes mudarem, e só então **tire** o antigo. Muitas vezes isso evita a versão 2 inteira.
