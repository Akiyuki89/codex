> [!definicao]
>
> Em projetos grandes, conferir os tipos pode demorar, e o editor começa a responder atrasado. Quase sempre a causa é uma de duas: **arquivos demais** ou **poucos tipos muito caros**. Dá para medir e saber qual.

> [!analogia] A fila na conferência
>
> A fila do conferente está enorme. Antes de contratar mais gente, **olhe a fila**. Há caixas de **outro galpão** ali por engano? Há **uma** caixa que leva vinte minutos sozinha? Cada causa pede um remédio, e trocar de conferente não resolve a caixa de vinte minutos.

```animacao
fila-da-conferencia-ts
```

## Passo 1: medir

```ts projeto.ts
interface Caixa {
  codigo: string
  peso: number
}

export const pesar = (caixa: Caixa) => caixa.peso
```

```bash
npx tsc --noEmit --extendedDiagnostics projeto.ts
```

```text saída
Files:              91
Lines:           59619
Identifiers:     50428
Symbols:         55637
Types:           34602
Instantiations:  33973
Memory used:    40267K
Parse time:     0.050s
Bind time:      0.018s
Check time:     0.322s
Total time:     0.392s
```

| Linha | O que procurar |
| --- | --- |
| Files | Muito mais arquivos do que o projeto tem? |
| Types e Instantiations | Milhões, em um projeto médio, apontam tipos caros |
| Memory used | Cresce junto com os tipos |
| Check time | A parte que os tipos afetam |

Repare que até um arquivo de sete linhas carrega dezenas de outros: são as descrições do próprio JavaScript e do navegador. Os números variam de uma máquina para outra.

## Passo 2: arquivos demais

Para saber **por que** um arquivo entrou:

```bash
npx tsc --noEmit --explainFiles projeto.ts
```

```text saída
projeto.ts
   Root file specified for compilation
```

Os remédios, em ordem de efeito:

- **`include` e `exclude`** certos, sem `dist`, relatórios ou cópias.
- **`types` curto.** No TypeScript 6 e no 7, a lista já começa vazia.
- **`skipLibCheck`** ligado.
- **`lib` sem `dom`** em projetos de servidor.

## Passo 3: tipos caros

```bash
npx tsc --noEmit --generateTrace rastro
```

Ele grava arquivos com o tempo gasto em cada pedaço. Abra o `trace.json` em uma ferramenta de rastros, como o Perfetto, e procure as barras compridas.

```text saída
legend.json
trace.json
types_0.json
```

O que costuma pesar:

| Caro | Mais leve |
| --- | --- |
| `A & B & C & D` com objetos grandes | `interface X extends A, B, C, D` |
| Uniões com centenas de membros | Um tipo base com um campo que identifica |
| Condicionais recursivos | Um tipo com nome, resolvido uma vez |
| Retorno enorme deduzido, exportado | Retorno anotado |

Uma `interface` é guardada pelo **nome** e comparada uma vez. Uma interseção é recalculada membro por membro.

## Passo 4: usar melhor a máquina

O TypeScript 7 foi reescrito em outra linguagem, Go, e confere em **paralelo**. A equipe relata ganhos de 8 a 12 vezes em projetos grandes. Duas opções novas:

```bash
npx tsc --noEmit --checkers 8
npx tsc --build --builders 4
```

| Opção | Controla |
| --- | --- |
| `--checkers` | Quantos conferentes trabalham juntos. O padrão é 4 |
| `--builders` | Quantos projetos de um monorepo são construídos juntos |
| `--singleThreaded` | Um de cada vez, para comparar ou economizar memória |

Mais conferentes gastam **mais memória**, porque repetem parte do trabalho. Meça antes de aumentar.

E nas execuções seguintes, `--incremental` guarda o que já foi conferido.

## Passo 5: o editor

Se só o editor está lento, feche os arquivos gerados e enormes, confira se ele usa a mesma versão do TypeScript que o projeto e reinicie o servidor de tipos.

> [!atencao] Não sacrifique a proteção sem medir
>
> Trocar tipos por `any` "para ficar rápido" perde a segurança e, muitas vezes, não muda o tempo. Ache a barra comprida primeiro.
