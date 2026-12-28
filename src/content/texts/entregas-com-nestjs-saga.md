> [!definicao]
>
> Uma **saga** é uma operação longa, feita de passos em módulos diferentes. Cada passo é gravado sozinho. Se um deles falha, os anteriores são **compensados**: uma ação nova desfaz o efeito de cada um.

> [!analogia] As migalhas de João e Maria
>
> João marca o caminho com migalhas para saber voltar. A cada passo para dentro da floresta, ele deixa **o jeito de desfazer aquele passo**. Só que passarinho come migalha. O nosso roteiro usa pedras: elas ficam gravadas no banco e continuam lá mesmo se a luz acabar.

```animacao
migalhas-de-joao-nestjs
```

## O roteiro

```ts src/pedidos/dominio/pedido.ts
export type Situacao = 'pagando' | 'na-cozinha' | 'chamando-entregador' | 'a-caminho' | 'entregue' | 'cancelado';

export type Acontecimento =
  | 'pagamento-aprovado' | 'pagamento-recusado'
  | 'preparo-aceito' | 'preparo-recusado'
  | 'entregador-a-caminho' | 'sem-entregador' | 'entrega-concluida'
  | 'cliente-desistiu';

export type Ordem =
  | 'cobrar' | 'preparar' | 'chamar-entregador' | 'avisar-saida'
  | 'estornar' | 'cancelar-preparo' | 'dispensar-entregador';

export type Pedido = {
  id: string;
  cliente: string;
  restaurante: string;
  destino: { x: number; y: number };
  centavos: number;
  situacao: Situacao;
};

type Passo = { vai: Situacao; ordens: Ordem[] };
const passo = (vai: Situacao, ...ordens: Ordem[]): Passo => ({ vai, ordens });

/** A viagem inteira de um pedido, com o caminho de volta de cada parada. */
const ROTEIRO: Record<Situacao, Partial<Record<Acontecimento, Passo>>> = {
  pagando: {
    'pagamento-aprovado': passo('na-cozinha', 'preparar'),
    'pagamento-recusado': passo('cancelado'),
    'cliente-desistiu': passo('cancelado'),
  },
  'na-cozinha': {
    'preparo-aceito': passo('chamando-entregador', 'chamar-entregador'),
    'preparo-recusado': passo('cancelado', 'estornar'),
    'cliente-desistiu': passo('cancelado', 'estornar'),
  },
  'chamando-entregador': {
    'entregador-a-caminho': passo('a-caminho', 'avisar-saida'),
    'sem-entregador': passo('cancelado', 'cancelar-preparo', 'estornar'),
    'cliente-desistiu': passo('cancelado', 'cancelar-preparo', 'estornar'),
  },
  'a-caminho': { 'entrega-concluida': passo('entregue') },
  entregue: {},
  // Uma resposta pode chegar depois do cancelamento. Cada uma traz algo para desfazer.
  cancelado: {
    'pagamento-aprovado': passo('cancelado', 'estornar'),
    'preparo-aceito': passo('cancelado', 'cancelar-preparo'),
    'entregador-a-caminho': passo('cancelado', 'dispensar-entregador'),
  },
};

export const COMECO: Passo = passo('pagando', 'cobrar');

/** Devolve o próximo passo, ou undefined quando o acontecimento não muda mais nada. */
export const reagir = (situacao: Situacao, acontecimento: Acontecimento): Passo | undefined => ROTEIRO[situacao][acontecimento];
```

Leia uma linha em voz alta: “chamando entregador, e não há entregador? Então cancela, manda parar o preparo e devolve o dinheiro”.

Não há `if` espalhado nem banco de dados. É uma **tabela**, e isso traz três vantagens:

- Dá para mostrar a quem entende do negócio e perguntar se está certo.
- O que não está escrito não acontece. Aviso repetido cai no vazio.
- Um programa consegue percorrê-la inteira, como veremos.

## A parte que quase todos esquecem

Olhe a situação `cancelado`. Ela parece o fim, e ainda assim tem três linhas.

Imagine: o pedido está em `pagando`, e o cliente desiste. Cancelamos. Meio segundo depois, chega a resposta da maquininha: **aprovado**. O dinheiro saiu de um pedido que não existe mais. Por isso `cancelado` continua ouvindo, e cada resposta atrasada vira uma ordem para desfazer.

## Quem conduz

O domínio decide. A `Conducao` executa a decisão: grava onde parou e manda as cartas.

```ts src/pedidos/aplicacao/conducao.ts
import { Injectable } from '@nestjs/common';
import { AoReceber, Correio, type Gravar } from '../../comum/correio.js';
import { CancelarPreparo, Preparar, PreparoAceito, PreparoRecusado } from '../../cozinha/contrato.js';
import { ChamarEntregador, DispensarEntregador, EntregaConcluida, EntregadorACaminho, SemEntregador } from '../../entregadores/contrato.js';
import { Cobrar, Estornar, PagamentoAprovado, PagamentoRecusado } from '../../pagamentos/contrato.js';
import { PedidoSaiu } from '../contrato.js';
import { type Acontecimento, type Ordem, type Pedido, reagir } from '../dominio/pedido.js';
import { Pedidos, Telas } from './portas.js';

/** Como cada ordem do roteiro vira mensagem para o módulo que a cumpre. */
const CARTAS: Record<Ordem, (p: Pedido) => object> = {
  cobrar: (p) => new Cobrar(p.id, p.centavos),
  estornar: (p) => new Estornar(p.id),
  preparar: (p) => new Preparar(p.id, p.restaurante),
  'cancelar-preparo': (p) => new CancelarPreparo(p.id),
  'chamar-entregador': (p) => new ChamarEntregador(p.id, p.destino),
  'dispensar-entregador': (p) => new DispensarEntregador(p.id),
  'avisar-saida': (p) => new PedidoSaiu(p.id),
};

/** A saga: ouve o que aconteceu, consulta o roteiro, grava onde parou e manda as próximas ordens. */
@Injectable()
export class Conducao {
  constructor(private readonly pedidos: Pedidos, private readonly telas: Telas, private readonly correio: Correio) {}

  /** Chame dentro de uma transação. Devolve false se o acontecimento não muda nada. */
  reagir(id: string, acontecimento: Acontecimento, entregador?: string) {
    const pedido = this.pedidos.buscar(id);
    const passo = pedido && reagir(pedido.situacao, acontecimento);
    if (!passo) return false;
    this.andar(pedido, passo, entregador);
    return true;
  }

  andar(pedido: Pedido, { vai, ordens }: NonNullable<ReturnType<typeof reagir>>, entregador?: string) {
    this.pedidos.mudarSituacao(pedido.id, vai);
    const { id, cliente, restaurante, centavos } = pedido;
    const tela = this.telas.ler(id) ?? { id, situacao: vai, restaurante, centavos, historia: [] };
    if (tela.historia.at(-1)?.situacao !== vai) tela.historia.push({ situacao: vai, hora: Date.now() });
    this.telas.gravar(cliente, { ...tela, situacao: vai, entregador: vai === 'cancelado' ? undefined : (entregador ?? tela.entregador) });
    for (const ordem of ordens) this.correio.postar(CARTAS[ordem](pedido));
  }

  private ao = (acontecimento: Acontecimento, { pedido }: { pedido: string }, nome?: string): Gravar =>
    () => void this.reagir(pedido, acontecimento, nome);

  @AoReceber(PagamentoAprovado) aprovado(m: PagamentoAprovado) { return this.ao('pagamento-aprovado', m); }
  @AoReceber(PagamentoRecusado) recusado(m: PagamentoRecusado) { return this.ao('pagamento-recusado', m); }
  @AoReceber(PreparoAceito) preparoAceito(m: PreparoAceito) { return this.ao('preparo-aceito', m); }
  @AoReceber(PreparoRecusado) preparoRecusado(m: PreparoRecusado) { return this.ao('preparo-recusado', m); }
  @AoReceber(EntregadorACaminho) aCaminho(m: EntregadorACaminho) { return this.ao('entregador-a-caminho', m, m.nome); }
  @AoReceber(SemEntregador) semEntregador(m: SemEntregador) { return this.ao('sem-entregador', m); }
  @AoReceber(EntregaConcluida) concluida(m: EntregaConcluida) { return this.ao('entrega-concluida', m); }
}
```

Repare em `CARTAS`. O domínio diz `estornar`, uma palavra dele. Só aqui ela vira `new Estornar(...)`, a mensagem do contrato de pagamentos. Se o contrato mudar, o roteiro nem fica sabendo.

Tudo em `andar` acontece dentro de **uma** transação: a situação nova, a tela do cliente e as ordens seguintes. Não existe pedido “na cozinha” sem a carta que avisa a cozinha.

## Provar todas as ordens

Um teste comum confere os casos em que você pensou. O problema da saga são os outros. Como o roteiro é uma tabela, um programa pode **jogar todas as partidas possíveis**:

```ts testes/roteiro.test.ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Acontecimento, COMECO, type Ordem, reagir, type Situacao } from '../src/pedidos/dominio/pedido.js';

type Mundo = {
  situacao: Situacao;
  /** Mensagens a caminho, em qualquer ordem de chegada. */
  voando: (Ordem | Acontecimento)[];
  cobrado: boolean;
  noFogo: boolean;
  comEntregador: boolean;
  desistiu: boolean;
};

/** O que cada módulo pode responder a cada ordem: a lista de futuros possíveis. */
const MODULOS: Partial<Record<Ordem, (m: Mundo) => Partial<Mundo & { responde: Acontecimento }>[]>> = {
  cobrar: () => [{ cobrado: true, responde: 'pagamento-aprovado' }, { responde: 'pagamento-recusado' }],
  preparar: () => [{ noFogo: true, responde: 'preparo-aceito' }, { responde: 'preparo-recusado' }],
  'chamar-entregador': () => [{ comEntregador: true, responde: 'entregador-a-caminho' }, { responde: 'sem-entregador' }],
  estornar: () => [{ cobrado: false }],
  'cancelar-preparo': () => [{ noFogo: false }],
  'dispensar-entregador': () => [{ comEntregador: false }],
  'avisar-saida': () => [{ noFogo: false }],
};

function* futuros(m: Mundo): Generator<Mundo> {
  const acontecer = (mundo: Mundo, a: Acontecimento): Mundo => {
    const passo = reagir(mundo.situacao, a);
    return passo ? { ...mundo, situacao: passo.vai, voando: [...mundo.voando, ...passo.ordens].sort() } : mundo;
  };
  for (const [i, mensagem] of m.voando.entries()) {
    const semEla = { ...m, voando: m.voando.toSpliced(i, 1) };
    const modulo = MODULOS[mensagem as Ordem];
    if (!modulo) yield acontecer(semEla, mensagem as Acontecimento);
    else for (const { responde, ...efeito } of modulo(m)) yield { ...semEla, ...efeito, voando: [...semEla.voando, ...(responde ? [responde] : [])].sort() };
  }
  if (!m.desistiu) yield { ...acontecer(m, 'cliente-desistiu'), desistiu: true };
}

test('em todas as ordens possíveis, ninguém paga por pedido cancelado', () => {
  const inicio: Mundo = { situacao: COMECO.vai, voando: [...COMECO.ordens], cobrado: false, noFogo: false, comEntregador: false, desistiu: false };
  const vistos = new Set<string>();
  const visitar = [inicio];
  const finais: Mundo[] = [];
  for (let m; (m = visitar.pop()); ) {
    const retrato = JSON.stringify(m);
    if (vistos.has(retrato)) continue;
    vistos.add(retrato);
    if (m.voando.length === 0) finais.push(m);
    visitar.push(...futuros(m));
  }

  assert.ok(vistos.size > 40, `só ${vistos.size} situações`);
  for (const m of finais) {
    if (m.situacao === 'cancelado') assert.deepEqual([m.cobrado, m.noFogo, m.comEntregador], [false, false, false], JSON.stringify(m));
    else assert.deepEqual([m.situacao, m.cobrado, m.noFogo, m.comEntregador], ['a-caminho', true, false, true], JSON.stringify(m));
  }
});
```

O teste guarda as mensagens que estão “voando” e, a cada passo, tenta entregar **cada uma delas** primeiro. Também tenta os dois resultados de cada módulo e o cliente desistindo em qualquer momento. São 46 situações diferentes. No fim de cada caminho, ele faz a pergunta que importa:

| Se terminou | Então |
| --- | --- |
| `cancelado` | Nada cobrado, nada no fogo, ninguém ocupado |
| `a-caminho` | Cobrado, fogão livre, uma pessoa entregando |

Para saber se o teste presta, apagamos três linhas do roteiro, uma por vez: o estorno atrasado, a dispensa do entregador e o cancelamento do preparo. Ele acusou as três.

> [!nao] Compensar na mesma linha da falha
>
> Um `catch` que chama `estornar()` parece resolver. E se o estorno falhar, ou o servidor cair antes dele? A compensação também precisa ser uma mensagem gravada, com novas tentativas.

> [!atencao] Nem tudo tem volta
>
> Depois de `a-caminho`, o cancelamento responde `409`. A comida saiu, e devolver o dinheiro passa a ser decisão de uma pessoa. Deixe os passos sem volta para o fim da saga.
