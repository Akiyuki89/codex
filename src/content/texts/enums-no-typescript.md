> [!definicao]
>
> Um **enum** (de "enumeração") é uma lista fechada de opções, cada uma com um nome. Você escreve `Status.Entregue` em vez de um texto ou número solto.

> [!analogia] O quadro de luzes
>
> Ao lado de cada doca há um quadro com três luzes: aguardando, carregando, liberada. Ninguém diz "a doca está no 2". Diz "está **carregando**". O enum é o quadro. Cada luz tem um nome e, por trás, um fio numerado.

```animacao
quadro-de-luzes-ts
```

## Enum numérico

```ts doca.ts
enum Doca {
  Aguardando,
  Carregando,
  Liberada,
}

const atual: Doca = Doca.Carregando

console.log(atual)
console.log(Doca[atual])
```

Node.js puro não roda `enum`. Usamos o tsx, que o transforma:

```text saída
1
Carregando
```

O valor guardado é `1`. A segunda linha faz o caminho de volta: do número para o nome.

Os números seguem a ordem. Se alguém inserir uma opção **no meio**, todas as de baixo mudam de número. Se esses números estiverem gravados em um banco de dados, os registros antigos passam a significar outra coisa.

## Enum de texto

```ts status.ts
enum Status {
  Aguardando = 'aguardando',
  Viajando = 'viajando',
  Entregue = 'entregue',
}

function avisar(status: Status) {
  console.log('Status:', status)
}

avisar(Status.Viajando)
```

O resultado:

```text saída
Status: viajando
```

O valor se explica sozinho e não depende da ordem. Se for usar enum, prefira este.

## O que ele vira

```bash
npx tsc --removeComments doca.ts
```

```text saída
"use strict";
var Doca;
(function (Doca) {
    Doca[Doca["Aguardando"] = 0] = "Aguardando";
    Doca[Doca["Carregando"] = 1] = "Carregando";
    Doca[Doca["Liberada"] = 2] = "Liberada";
})(Doca || (Doca = {}));
const atual = Doca.Carregando;
console.log(atual);
console.log(Doca[atual]);
```

Um objeto com ida e volta: `Doca.Carregando` é `1`, e `Doca[1]` é `'Carregando'`. Este é o pedaço que não dá para só apagar.

## Dois comportamentos que surpreendem

**O texto igual não serve.** O enum é um tipo com nome próprio:

```ts surpresa.ts
enum Status {
  Viajando = 'viajando',
}

const a: Status = Status.Viajando
const b: Status = 'viajando'
```

O resultado:

```text saída
surpresa.ts:6:7 - error TS2322: Type '"viajando"' is not assignable to type 'Status'.

6 const b: Status = 'viajando'
        ~
```

Isso incomoda quando o valor vem de um JSON.

**Percorrer um enum numérico traz tudo dobrado:**

```ts dobrado.ts
enum Doca { Aguardando, Carregando }

console.log(Object.keys(Doca))
```

O resultado:

```text saída
[ '0', '1', 'Aguardando', 'Carregando' ]
```

Vieram os números e os nomes, por causa do caminho de volta. Nos enums de texto isso não acontece.

## Devo usar?

| A favor | Contra |
| --- | --- |
| Nome claro em cada uso | Gera código, não some |
| Renomear é seguro | Não roda direto no Node.js |
| Comum em projetos Angular e NestJS | Não aceita o texto equivalente |

Muitas equipes hoje preferem uma **união de textos**, que faz quase tudo isso sem gerar código. Saiba ler enum, porque há muito código com ele.

> [!atencao] Não misture número e texto
>
> `enum X { A, B = 'b' }` compila, e cada opção se comporta de um jeito. Escolha um formato e escreva todos os valores.
