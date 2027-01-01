> [!definicao]
>
> O **modo watch** ("observar") deixa o compilador aberto no terminal. Toda vez que um arquivo é salvo, ele confere outra vez e mostra a lista nova de erros.

> [!analogia] O conferente ao lado da mesa
>
> Sem o watch, você termina um lote, **chama** o conferente, espera e volta à mesa. Com o watch, ele puxa uma cadeira e fica ao seu lado. Você cola uma etiqueta, e ele já diz "ok" ou "essa não". Quando o dia acaba, você se despede, e ele vai embora.

```animacao
conferente-ao-lado-da-mesa-ts
```

## Ligando

```bash
npx tsc --watch
```

A forma curta é `npx tsc -w`. Dá para juntar com outras opções, como `npx tsc --watch --noEmit`.

Gravamos uma sessão de verdade. O arquivo começou certo:

```ts taxa.ts
export const taxa: number = 10
```

Pouco depois, alguém salvou isto por cima:

```ts taxa.ts
export const taxa: number = 'dez'
```

O terminal mostrou, sem ninguém pedir de novo:

```text saída
03:12:27 PM - Starting compilation in watch mode...
03:12:27 PM - Found 0 errors. Watching for file changes.
03:12:28 PM - File change detected. Starting incremental compilation...
taxa.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'.
03:12:28 PM - Found 1 error. Watching for file changes.
```

Leia em ordem: começou, achou zero erros, **percebeu a mudança**, refez a conta e achou um erro. Para sair, aperte **Ctrl + C**.

## Por que é rápido

Na primeira vez, ele lê todos os arquivos. Da segunda em diante, guarda na memória o que já sabe e só refaz o que foi afetado pela mudança.

| | `npx tsc` | `npx tsc --watch` |
| --- | --- | --- |
| Termina sozinho? | Sim | Não, espera você encerrar |
| Lê tudo de novo? | Sim | Só na primeira vez |
| Serve para | Publicar, conferir antes de enviar | Programar |

## Watch não é rodar

O `tsc --watch` confere e gera o JavaScript. Ele **não executa** o programa. Para isso, há outro watch, o do Node.js:

```bash
node --watch src/principal.ts
```

Esse roda o programa de novo a cada mudança, mas não confere tipos. Os dois se completam, um em cada terminal:

**Dois terminais abertos**

```fluxo
Terminal 1: tsc --watch --noEmit | Aponta os erros de tipo
Terminal 2: node --watch | Roda o programa
Você salva o arquivo | Os dois reagem juntos
```

Quem usa Vite, Next.js ou outra ferramenta com servidor de desenvolvimento já tem o segundo. Só falta o primeiro.

> [!nao] Preciso dele se o editor já sublinha?
>
> O editor mostra os erros dos arquivos **abertos**. O watch mostra os do projeto inteiro. Ele faz diferença quando você muda uma função usada em dez lugares.

> [!atencao] Lista estranha depois de instalar um pacote?
>
> Instalar pacotes ou trocar de branch no Git com o watch aberto pode deixá-lo confuso. Se a lista parecer errada, encerre com Ctrl + C e abra de novo.
