> [!definicao]
>
> Ao ler `import { x } from './frete'`, o TypeScript precisa descobrir **qual arquivo é esse**. As regras dessa busca são a `moduleResolution`. A opção `paths` acrescenta apelidos à busca, como `@/frete` no lugar de `../../../frete`.

> [!analogia] Achar a prateleira
>
> O bilhete diz "pegue na prateleira do frete". Um entregador do tipo **nodenext** exige o endereço completo: corredor, número e letra. Um do tipo **bundler** aceita "ah, é ali". E há o **apelido**: todo mundo no galpão chama o corredor 14 de "praia". Funciona muito bem, até chegar um motorista de fora que nunca ouviu esse nome.

```animacao
prateleira-com-apelido-ts
```

## Os dois jeitos atuais

| | `nodenext` | `bundler` |
| --- | --- | --- |
| Para quem | Node.js e bibliotecas | Vite, Next.js, esbuild |
| `'./frete'` sem extensão | Recusa (em módulos ES) | Aceita |
| Vem junto com | `module: nodenext` | `module: esnext` ou `preserve` |

Você raramente escreve essa opção: ela segue o `module`. Os valores antigos, `node` e `classic`, foram removidos na versão 7.

Veja a exigência da extensão:

```ts src/frete.ts
export const calcularFrete = (peso: number) => peso * 3
```

```ts src/principal.ts
import { calcularFrete } from './frete'

console.log(calcularFrete(2))
```

```bash
npx tsc --noEmit --module nodenext src/principal.ts
```

```text saída
error TS5112: tsconfig.json is present but will not be loaded if files are specified on commandline. Use '--ignoreConfig' to skip this error.
```

O Node.js não adivinha a extensão, e o TypeScript avisa antes de você descobrir isso no servidor. Note que a sugestão já vem na mensagem.

## paths: apelidos

Em projetos grandes aparecem caminhos como `../../../comum/frete`. Com `paths`, o começo ganha um apelido:

```json tsconfig.json
{
  "compilerOptions": {
    "noEmit": true,
    "module": "esnext",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["app"]
}
```

```ts app/tela.ts
import { calcularFrete } from '@/frete'

console.log(calcularFrete(5))
```

Leia a regra assim: "`@/` qualquer coisa fica em `./src/` qualquer coisa". O conferente aprova:

```text saída
nenhum erro
```

Tutoriais antigos pedem também `baseUrl`. Ela foi removida: escreva os caminhos a partir do `tsconfig.json`, começando com `./`.

## A pegadinha do apelido

Agora rode:

```text saída
Error [ERR_MODULE_NOT_FOUND]: Cannot find package '@/frete' imported from app/tela.ts
```

O `paths` só ensina o apelido ao **conferente**. O Node.js nunca ouviu falar dele. Quem empacota (Vite, Next.js) precisa ter a mesma regra na sua própria configuração.

## O apelido que os dois entendem

O `package.json` tem um campo `imports` que o Node.js conhece, e o TypeScript também. Os apelidos começam com `#`:

```json package.json
{
  "type": "module",
  "imports": {
    "#deposito/*": "./src/*"
  }
}
```

```ts app/tela.ts
import { calcularFrete } from '#deposito/frete.ts'

console.log(calcularFrete(5))
```

O resultado:

```text saída
15
```

Uma regra só, dois leitores. Para programas em Node.js, prefira esta forma.

## "Cannot find module"

**Quando o import não é achado**

```fluxo
Confira o nome | Maiúsculas contam no servidor
Confira a extensão | nodenext pede .js
É um pacote? | Veja se foi instalado
Ainda nada? | npx tsc --traceResolution mostra a busca inteira
```

> [!atencao] Não use apelido para tudo
>
> `./frete.js`, na mesma pasta, já é curto e funciona em qualquer ferramenta. Guarde o apelido para os caminhos que sobem três andares.
