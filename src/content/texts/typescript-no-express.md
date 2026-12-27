> [!definicao]
>
> O **TypeScript** é o JavaScript com **tipos**: você diz o que cada coisa é, e a ferramenta avisa quando algo não combina. No Express, ele sabe o que existe em `req` e em `res`, e completa o código no editor.

> [!analogia] As etiquetas nos potes
>
> Numa cozinha com potes iguais, sal e açúcar se confundem. Com **etiquetas**, o engano aparece **antes** de estragar o bolo. As etiquetas não mudam o sabor de nada: na hora de assar, ninguém as come. Com os tipos é igual: ajudam quem escreve e somem na hora de rodar.

```animacao
etiquetas-nos-potes-express
```

## Instalar

```bash
npm install --save-dev typescript @types/express @types/node
```

São dependências de **desenvolvimento**: só o programador precisa delas.

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "strict": true,
    "skipLibCheck": true
  }
}
```

- **`strict`** liga as conferências que valem a pena.
- **`noEmit`** diz que o `tsc` só confere, sem gerar arquivos.
- **`erasableSyntaxOnly`** barra o que o Node não consegue apagar, como `enum`.
- **`allowImportingTsExtensions`** deixa importar com o final `.ts`, como o Node pede.

## O servidor em TypeScript

```ts app.ts
import express from 'express'

const app = express()

app.get('/livros/:id', (req, res) => {
  res.json({ id: Number(req.params.id) })
})

app.listen(3000)
```

Nenhum tipo escrito, e tudo está tipado: o editor sabe que `req.params.id` é um texto, porque **leu o `:id` do endereço**.

## Rodar e conferir são duas coisas

```bash
node app.ts
```

O Node (a partir do 22.18) **apaga** os tipos e executa o resto. Ele **não confere** nada. Quem confere é:

```bash
npx tsc
```

Erre o nome do parâmetro de propósito:

```ts engano.ts
import express from 'express'

const app = express()

app.get('/livros/:id', (req, res) => {
  res.json({ id: req.params.codigo })
})
```

```bash
npx tsc
```

```text Resposta
engano.ts(6,29): error TS2339: Property 'codigo' does not exist on type '{ id: string; }'.
```

O engano foi pego **sem ligar o servidor**. Ponha os dois comandos no projeto:

```json package.json
{
  "scripts": {
    "dev": "node --watch app.ts",
    "tipos": "tsc"
  }
}
```

## Função separada da rota

Fora da rota, o TypeScript não vê o endereço. Aí você escreve o tipo:

```ts rotas.ts
import express, { type Request, type Response } from 'express'

const app = express()

function mostrarLivro(req: Request<{ id: string }>, res: Response) {
  res.json({ id: Number(req.params.id) })
}

app.get('/livros/:id', mostrarLivro)
```

O `type` no `import` avisa que aquilo é só tipo, e o Node o apaga junto.

> [!nao] Confiar no tipo do corpo
>
> `req.body` tem o tipo `any`: o TypeScript aceita qualquer coisa ali. O que o cliente manda só se conhece **com o programa rodando**, então quem confere é a [validação](/conceitos/validacao-no-express).

> [!atencao] E o tsx, o ts-node, a pasta dist?
>
> Projetos mais antigos usam essas ferramentas ou compilam para `dist/`. Ainda funciona. Compilar continua fazendo sentido se você usa recursos que o Node não apaga, como `enum` e decorators.
