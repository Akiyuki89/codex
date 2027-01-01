> [!definicao]
>
> Muitas bibliotecas são escritas em TypeScript ou publicam um `.d.ts` **junto**. Ao instalar o pacote, os tipos já estão lá. Não é preciso `@types`.

> [!analogia] O manual já vem na caixa
>
> Abra a caixa antes de sair procurando o manual. Cada vez mais, ele **já está dentro**, escrito por quem fez o produto. E o manual do fabricante costuma ser o melhor: muda junto com cada versão.

```animacao
manual-na-caixa-ts
```

## Como descobrir

```bash
npm view zod exports --json | head -6
ls node_modules/zod/*.d.cts
```

```text saída
node_modules/zod/compile.d.cts
node_modules/zod/index.d.cts
```

Na prática, há um jeito mais rápido: importe e veja se o editor reclama.

| Sinal | Quer dizer |
| --- | --- |
| Importou e o autocompletar funciona | Traz os tipos |
| Aviso TS7016 | Não traz |
| Selo **TS** na página do npm | Traz |
| `"types"` no `package.json` do pacote | Traz |

O comando `npm view` consulta a internet, e por isso só o segundo foi executado aqui.

## Ler a ficha em vez da documentação

Com o cursor sobre um nome, **F12** no VS Code abre a definição. Ou deixe o editor mostrar:

```ts mostra.ts
import { z } from 'zod'

const Codigo = z.string().min(2)
const tentar = Codigo.safeParse('A1')
//    ^?
```

O resultado:

```text saída
const tentar: z.ZodSafeParseResult<string>
```

E a lista do que dá para chamar, com o ponto:

```ts lista.ts
import { z } from 'zod'

z.string().st
```

O resultado:

```text saída
startsWith
```

## Pegar tipos que não foram exportados

Às vezes a biblioteca usa um tipo nas funções, mas **não o exporta** com nome. Tire-o da própria função:

```ts extrair.ts
import { createServer } from 'node:http'

type Opcoes = Parameters<typeof createServer>[0]
type Servidor = ReturnType<typeof createServer>

function porta(servidor: Servidor) {
  const onde = servidor.address()
  return typeof onde === 'object' && onde !== null ? onde.port > 0 : false
}

const servidor: Servidor = createServer()
console.log(porta(servidor))
```

O resultado:

```text saída
false
```

`Parameters` e `ReturnType` leem a assinatura. Se a biblioteca mudar, o seu tipo acompanha.

## Quando os tipos da biblioteca estão errados

**Antes de calar o conferente**

```fluxo
Atualize a biblioteca | Talvez já esteja corrigido
Confira a documentação | Talvez o erro seja seu
Use um as no menor lugar possível | Com um comentário e o endereço do aviso aberto
Abra um aviso no projeto | Outras pessoas vão agradecer
```

## Uma boa biblioteca, pelos tipos

Antes de escolher entre duas bibliotecas, teste os tipos por cinco minutos. Passe um argumento errado de propósito. Veja se o resultado sai com tipo ou como `any`. Veja se a mensagem de erro se entende. Você vai conviver com isso todos os dias.

> [!atencao] Ter tipos não é ter bons tipos
>
> Uma biblioteca pode trazer um `.d.ts` cheio de `any`. O editor completa os nomes, e o conferente não pega nada. Passe o mouse no **resultado** das funções, e não só nas funções.
