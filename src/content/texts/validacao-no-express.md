> [!definicao]
>
> **Validar** é conferir se o que chegou tem o **formato** e os **valores** que você aceita, antes de usar. O **Zod** é uma biblioteca em que você descreve o dado uma vez, num **esquema**, e ganha a conferência e o tipo do TypeScript.

> [!analogia] O molde da pastelaria
>
> A massa passa pelo **molde**. O que tem o tamanho certo vira pastel. O que sobra em volta é **cortado**. Massa pequena demais **não fecha**, e volta. Ninguém mede pastel com régua, um por um. O esquema é o molde: aprova, apara as sobras ou devolve.

```animacao
molde-da-pastelaria-express
```

## Descrever

```bash
npm install zod
```

```ts livro.esquema.ts
import { z } from 'zod'

export const NovoLivro = z.object({
  titulo: z.string().trim().min(1, 'Informe o título').max(200),
  ano: z.int().min(1450).max(2100).optional(),
  autores: z.array(z.string().trim().min(1)).min(1, 'Informe ao menos um autor'),
  idioma: z.enum(['pt', 'en', 'es']).default('pt'),
})

export type NovoLivro = z.infer<typeof NovoLivro>
```

A última linha cria o **tipo** a partir do esquema. Mudou o esquema, o tipo muda junto.

## Conferir

```ts conferir.ts
import { NovoLivro } from './livro.esquema.ts'

const bom = NovoLivro.safeParse({
  titulo: '  Vidas Secas ',
  autores: ['Graciliano Ramos'],
  admin: true,
})
console.log(bom.data)

const ruim = NovoLivro.safeParse({ titulo: '', ano: '1938', autores: [] })
for (const problema of ruim.error?.issues ?? []) {
  console.log(problema.path.join('.'), '→', problema.message)
}
```

```bash
node conferir.ts
```

```text Resposta
{
  titulo: 'Vidas Secas',
  autores: [ 'Graciliano Ramos' ],
  idioma: 'pt'
}
titulo → Informe o título
ano → Invalid input: expected number, received string
autores → Informe ao menos um autor
```

No primeiro, repare em três coisas: os espaços **sumiram**, o `idioma` **ganhou o padrão** e o `admin` foi **descartado**. No segundo, vieram **todos** os problemas de uma vez, e não só o primeiro.

## Na rota

```ts app.ts
app.post('/livros', (req, res) => {
  const resultado = NovoLivro.safeParse(req.body)

  if (!resultado.success) {
    res.status(400).json({
      erro: 'Dados inválidos',
      campos: resultado.error.issues.map((i) => ({
        campo: i.path.join('.'),
        problema: i.message,
      })),
    })
    return
  }
  const livro = resultado.data // já tem o tipo NovoLivro
  res.status(201).json({ id: 1, ...livro })
})
```

```bash
curl -X POST http://localhost:3000/livros \
  -H 'Content-Type: application/json' -d '{"titulo":""}'
```

```json Resposta
{"erro":"Dados inválidos","campos":[{"campo":"titulo","problema":"Informe o título"},{"campo":"autores","problema":"Invalid input: expected array, received undefined"}]}
```

Use sempre o **`resultado.data`**. O `req.body` continua sendo o original, com as sobras.

## Mensagens em português

As mensagens que você não escreveu saem em inglês. A linha `z.config(z.locales.pt())`, no começo do programa, troca todas. O `ano: '1938'` passa a dizer:

```text Mensagem
Entrada inválida: esperava um número, recebeu um texto
```

## O que vem do endereço é texto

Em `req.params` e `req.query`, tudo é texto. O **`z.coerce`** converte antes de conferir:

```ts busca.ts
import { z } from 'zod'

const Busca = z.object({
  pagina: z.coerce.number().int().min(1).default(1),
  novidades: z.stringbool().default(false),
})

console.log(Busca.parse({ pagina: '3', novidades: 'false' }))
// { pagina: 3, novidades: false }
```

Para sim ou não, use `z.stringbool()`. O `z.coerce.boolean()` considera `"false"` **verdadeiro**, porque é um texto não vazio.

> [!nao] Validar só na tela
>
> A conferência no navegador ajuda a pessoa. Quem usa `curl` não passa por ela. A do servidor é a que protege.

> [!atencao] Formato não é regra de negócio
>
> “O ano é um número” é formato, e fica no esquema. “O leitor já tem três livros” depende do banco, e fica no [serviço](/conceitos/camadas-no-express).
