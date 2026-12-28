> [!definicao]
>
> Tratar o **erro como valor** é **devolver** a falha em vez de lançá-la. A função responde com um `Resultado`: ou deu certo, e o valor está ali, ou não deu, e o motivo está ali, com nome. Quem chama é obrigado a olhar antes de usar.

> [!analogia] O envelope do laboratório
>
> Você faz um exame e recebe um **envelope**. Pode ser boa notícia ou não. O laboratório não telefona gritando no meio da noite, nem deixa de entregar se o resultado for ruim. O envelope chega **sempre**, e você o abre antes de decidir qualquer coisa. O alarme de incêndio é outra coisa: toca quando o prédio pega fogo, e aí ninguém está preocupado com envelopes.

```animacao
envelope-rn
```

## O que o `throw` esconde

```ts por-que-nao-lancar.ts
class BarracaFechada extends Error {}

export async function fecharLancando(horaAtual: number): Promise<string> {
  if (horaAtual >= 13) throw new BarracaFechada();
  return 'e1';
}
```

Leia só a assinatura: `Promise<string>`. Nada diz que a barraca pode estar fechada. Quem chama descobre em produção. E o `catch` recebe um `unknown`: pode ser a barraca, pode ser a rede, pode ser um erro de digitação seu. O TypeScript não sabe, e não avisa.

## O tipo

```ts src/comum/resultado.ts
export type Resultado<Valor, Erro> =
  | { readonly ok: true; readonly valor: Valor }
  | { readonly ok: false; readonly erro: Erro };

export const certo = <Valor>(valor: Valor): { ok: true; valor: Valor } => ({ ok: true, valor });
export const errado = <const Erro>(erro: Erro): { ok: false; erro: Erro } => ({ ok: false, erro });
```

São só essas linhas. Não precisa de biblioteca. O campo `ok` é a etiqueta do envelope:

```ts abrir-o-envelope.ts
import type { Resultado } from '@/comum/resultado';

type Recusa = { tipo: 'sacola-vazia' } | { tipo: 'barraca-fechada'; fechouAs: number };

export function descrever(resposta: Resultado<{ id: string }, Recusa>): string {
  // resposta.valor aqui não compila: ninguém olhou a etiqueta ainda
  if (!resposta.ok) return `Não deu: ${resposta.erro.tipo}`;
  return `Encomenda ${resposta.valor.id}`;
}
```

## Uma mensagem para cada motivo

```ts src/encomendas/tela/mensagem.ts
import type { FalhaNoEnvio } from '../aplicacao/fechar-encomenda';
import type { Recusa } from '../dominio/encomenda';

const reais = (centavos: number) => `R$ ${(centavos / 100).toFixed(2).replace('.', ',')}`;

export function mensagem(erro: Recusa | FalhaNoEnvio): string {
  switch (erro.tipo) {
    case 'sacola-vazia':
      return 'Escolha ao menos um produto.';
    case 'barraca-fechada':
      return `A barraca fechou às ${erro.fechouAs}h.`;
    case 'abaixo-do-minimo':
      return `Faltam ${reais(erro.faltamCentavos)} para o mínimo.`;
    case 'sem-internet':
      return 'Sem internet. A sua sacola continua guardada.';
    case 'servidor-recusou':
      return 'A feira não aceitou a encomenda. Tente de novo em instantes.';
    default:
      return erro satisfies never;
  }
}
```

A última linha é a parte mais valiosa. Se todos os casos foram tratados, ali não sobra nada, e o tipo é `never`. Acrescentamos um motivo novo ao domínio, `produto-esgotado`, sem mexer neste arquivo. O TypeScript parou:

```text tsc
mensagem.ts(19,7): error TS2322: Type '{ tipo: "produto-esgotado"; nome: string; }'
  is not assignable to type 'string'.
```

O compilador mostrou o lugar que faltava. Com `throw`, a pessoa veria um “algo deu errado”.

## Quando usar cada um

| Situação | Jeito |
| --- | --- |
| A barraca fechou, faltou saldo, sem internet | `Resultado`: faz parte do dia |
| O servidor mandou um formato impossível | `throw`: é defeito |
| Um `switch` chegou onde não devia | `throw`: é defeito |
| A função só tem um jeito de falhar | `null` já serve |

A pergunta que separa: **a pessoa pode fazer algo a respeito?** Se sim, é valor. Se só um programador resolve, é exceção. Ela sobe até o [tratamento de erro da tela](/conceitos/erros-novas-tentativas-e-tempo-limite-no-react-native) e até o relatório de falhas.

## A fronteira com quem lança

`fetch`, SQLite e quase toda biblioteca lançam. Traduza **uma vez**, no adaptador, com um `try` curto. Foi o que fez o [envio da encomenda](/conceitos/injecao-de-dependencia-sem-biblioteca-no-react-native). Daí para dentro, só envelopes.

> [!nao] `catch { return errado(…) }` em volta de tudo
>
> Um erro de digitação seu, dentro do `try`, viraria “sem internet”. Ponha no `try` só a linha que fala com o mundo de fora.

> [!nao] Dentro do TanStack Query
>
> O Query espera uma exceção para marcar erro e tentar de novo. Se a função devolver `{ ok: false }`, para ele **deu certo**. Na função de busca, lance. Nos comandos, como fechar encomenda, devolva.

> [!atencao] Resultado ignorado é erro engolido
>
> `await fecharEncomenda(barraca)` sem olhar a resposta compila e esconde a falha. Uma exceção ao menos faria barulho. Em revisão, procure chamadas cujo resultado ninguém usa.
