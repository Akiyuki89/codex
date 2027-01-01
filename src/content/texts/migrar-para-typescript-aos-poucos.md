> [!definicao]
>
> **Migrar aos poucos** é converter **um arquivo por vez**, com o projeto funcionando o tempo todo. O TypeScript foi feito para isso: um `.ts` importa um `.js`, e o contrário também.

> [!analogia] Trocar o piso com a loja aberta
>
> O Téo precisa trocar o piso do galpão. Fechar por um mês está fora de questão. Ele troca **uma fileira por noite**. De dia, todos trabalham, pisando em piso velho aqui e novo ali. Começa pelo **corredor principal**, por onde todo mundo passa.

```animacao
piso-uma-fileira-por-noite-ts
```

## O roteiro

**Sem parar o projeto**

```fluxo
Instale e crie o tsconfig | Com allowJs ligado
Faça o build e os testes passarem | Ainda com tudo em JavaScript
Ponha o tsc no servidor de testes | Para não andar para trás
Converta as folhas | Arquivos que não importam ninguém do projeto
Suba até o topo | As telas e a entrada por último
Aperte as regras | strict, por partes
```

## O tsconfig do primeiro dia

```json tsconfig.json
{
  "compilerOptions": {
    "allowJs": true,
    "checkJs": false,
    "strict": false,
    "noEmit": true,
    "module": "nodenext",
    "allowImportingTsExtensions": true
  },
  "include": ["src"]
}
```

Repare no `"strict": false` **escrito**. No TypeScript 7, ele já vem ligado quando ninguém diz nada. Para uma migração grande, começar com ele desligado e ligar depois costuma ser mais tranquilo.

## Converter um arquivo

O arquivo de contas não importa nenhum outro do projeto. É uma **folha**, e vai primeiro:

```js src/principal.js
import { somarPesos } from './pesos.ts'

console.log(somarPesos([{ peso: 4 }, { peso: 9 }]))
```

```ts src/pesos.ts
export function somarPesos(caixas) {
  let total = 0
  for (const caixa of caixas) total += caixa.peso
  return total
}
```

O resultado:

```text saída
13
```

Só a extensão mudou, e nada quebrou. O JavaScript que ficou já importa o arquivo novo. Com o arquivo convertido, escreva os tipos dele:

```ts src/pesos.ts
export function somarPesos(caixas: { peso: number }[]): number {
  let total = 0
  for (const caixa of caixas) total += caixa.peso
  return total
}
```

O resultado:

```text saída
13
```

## Regras para não se perder

| Faça | Evite |
| --- | --- |
| Um arquivo ou uma pasta por pedido de revisão | Um pedido com trezentos arquivos |
| Trocar a extensão **sem** mudar o comportamento | Aproveitar para reescrever |
| `git mv`, para manter o histórico | Apagar e criar de novo |
| `unknown` nas bordas | `any` espalhado |
| `// @ts-expect-error` com o motivo | `// @ts-ignore` |

Os erros que aparecerem ao converter podem ser **defeitos de verdade**. Anote-os e conserte em outro pedido, separado.

## Pontos que costumam travar

- **Bibliotecas sem tipos.** Resolva essas antes, porque afetam muitos arquivos.
- **Objetos montados aos pedaços.** `const caixa = {}` seguido de `caixa.peso = 4` dá erro em um `.ts`. Crie o objeto inteiro de uma vez.
- **Funções com muitos formatos de entrada.** Descreva o que existe hoje, com uniões, e só depois simplifique.
- **require.** Troque por `import` antes, ainda em JavaScript.

## Medir o avanço

```bash
echo "js: $(find src -name '*.js' | wc -l), ts: $(find src -name '*.ts' | wc -l)"
```

```text saída
js: 3, ts: 1
```

Um número que desce a cada semana mantém a equipe animada. E uma regra que ajuda: **arquivo novo nasce em `.ts`**.

> [!atencao] Não converta tudo com any só para dizer que acabou
>
> Um projeto cheio de `any` tem o trabalho do TypeScript sem a proteção. Um arquivo `.js` honesto é melhor que um `.ts` que mente.
