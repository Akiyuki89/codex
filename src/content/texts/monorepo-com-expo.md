> [!definicao]
>
> Um **monorepo** é um repositório único com **vários projetos**: o aplicativo, o servidor, o site. Os **workspaces** do npm permitem que um use o outro como se fosse um pacote instalado, sem publicar nada.

> [!analogia] O quintal de três casas
>
> Três casas da família ficam no mesmo terreno. Cada uma tem a sua porta, a sua cozinha e a sua conta de luz. O **quintal** é um só, com o varal, a churrasqueira e as ferramentas. Quem compra uma furadeira põe no quintal, e as três usam. Em troca, há uma regra: se alguém trocar o cadeado, avisa **todo mundo no mesmo dia**.

```animacao
quintal-rn
```

## Para que serve

A Feirinha tem duas contas de total: uma no aplicativo, outra no servidor. Um dia uma delas ganha desconto e a outra não. O cliente vê R$ 17,98 e paga R$ 16,18. Com um pacote comum, a conta é **uma**.

## A árvore

```arvore
feirinha
├── package.json          # lista os workspaces
├── package-lock.json     # um só para todos
├── node_modules          # um só, na raiz
├── apps
│   ├── celular           # o projeto Expo
│   └── servidor          # o projeto Node
└── packages
    └── dominio           # o que os dois usam
```

```json package.json
{
  "name": "feirinha",
  "private": true,
  "workspaces": ["apps/*", "packages/*"]
}
```

## O pacote de dentro

```json packages/dominio/package.json
{
  "name": "@feirinha/dominio",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": "./src/index.ts"
}
```

```ts packages/dominio/src/index.ts
export type Item = { centavos: number; quantidade: number };

export function totalEmCentavos(itens: readonly Item[]): number {
  return itens.reduce((soma, item) => soma + item.centavos * item.quantidade, 0);
}
```

O `exports` aponta direto para o TypeScript. Não há etapa de compilação: mudou aqui, os dois veem na hora.

Em cada projeto que usa, acrescente a dependência com asterisco, que quer dizer “a que está aqui”:

```json apps/celular/package.json (trecho)
{
  "dependencies": {
    "@feirinha/dominio": "*"
  }
}
```

```bash
npm install
npm run start -w servidor
npx expo start
```

O `npm install` roda na raiz. O `-w` escolhe o projeto. O comando do Expo roda **dentro** de `apps/celular`.

## O que o npm fez

Um atalho:

```text ls -l node_modules/@feirinha
dominio -> ../../packages/dominio
```

É só isso. Quando o código pede `@feirinha/dominio`, chega à pasta de verdade.

Montamos essa árvore. O servidor, com Node 26, leu o `.ts` do pacote sem nada a mais e respondeu `1798`. E o `expo export` empacotou o aplicativo **sem nenhum `metro.config.js`**. Muitos tutoriais mandam configurar `watchFolders` e `nodeModulesPaths`. Isso era preciso antes do SDK 52. Se o seu projeto tem essas linhas, a documentação pede para tirar.

## Dois React no mesmo lugar

É o tropeço clássico. Criamos um pacote `ui` que pedia `react@19.2.0`, enquanto o aplicativo usava `19.3.0`. O npm guardou os dois, e o teste caiu:

```text Saída do Jest (trecho)
Invalid hook call. Hooks can only be called inside of the body of a function component.
3. You might have more than one copy of React in the same app
```

O `useState` do pacote conversava com um React, e a tela era desenhada por outro. Curioso: **no aplicativo empacotado, só havia um**. O Expo SDK 58 obriga `react`, `react-native` e mais alguns a virem da pasta do aplicativo. A proteção é do empacotador do Expo. O Jest não a tem, nem o seu site.

O conserto é o pacote **não trazer** o React. Ele declara que espera encontrar um:

```json packages/ui/package.json (trecho)
{
  "peerDependencies": { "react": "*", "react-native": "*" }
}
```

```bash
npm dedupe
npm ls react
```

> [!nao] Trocar só o `package.json`
>
> Fizemos a mudança e rodamos `npm install`. Ele respondeu “up to date” e **manteve a cópia velha**, porque ela ainda servia. O `npm dedupe` a tirou, e o teste passou.

## Vale a pena?

| Situação | Monorepo? |
| --- | --- |
| Aplicativo e servidor em TypeScript, mesmo time | Sim |
| Aplicativo e site com regras em comum | Sim |
| Só o aplicativo | Não. [Pastas por funcionalidade](/conceitos/pastas-por-funcionalidade-no-react-native) bastam |
| Times que publicam em ritmos muito diferentes | Pense duas vezes |

A comparação com vários repositórios está em [monorepo no Git](/conceitos/monorepo-no-git).

> [!atencao] O celular da pessoa não atualiza junto
>
> Mudou o pacote comum? O servidor muda hoje. O aplicativo instalado continua com a conta **antiga** até ser atualizado. O código é um só, mas as versões no mundo são muitas. O servidor precisa aceitar as anteriores.
