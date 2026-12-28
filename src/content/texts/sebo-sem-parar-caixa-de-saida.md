> [!definicao]
>
> Na **caixa de saída** (*outbox*), o sistema não envia a mensagem na hora. Ele a **grava no próprio banco, junto com o pedido**, e um segundo programa cuida da entrega. Ou existem o pedido e o aviso, ou não existe nenhum dos dois.

> [!analogia] A carta presa na chave do carro
>
> Marta precisa levar uma carta ao correio amanhã. Se deixar em cima da mesa, vai esquecer. Ela prende a carta no **chaveiro do carro**, com um elástico. Agora não há como sair de casa com um e sem o outro. Se o correio estiver fechado, a carta continua ali, presa, esperando a próxima saída.

```animacao
carta-presa-na-chave-sebo
```

## Por que não enviar na hora

Existem duas ordens possíveis, e as duas falham:

- **Enviar e depois gravar**, como a loja antiga. Se a gravação falhar, o cliente recebeu a confirmação de uma compra que não existe.
- **Gravar e depois enviar.** Se o programa cair entre as duas coisas, o pedido existe, e ninguém avisa o cliente.

Banco e e-mail são sistemas diferentes, e nenhum comando grava nos dois de uma vez. A saída é gravar em um só.

## As tabelas novas

```sql migracao/001-abrir-espaco.sql
-- Só acrescenta. A loja antiga nem percebe que estas tabelas existem.
create table if not exists pedidos (
  numero   integer primary key,
  cliente  text    not null,
  codigo   integer not null,
  uf       text    not null check (length(uf) = 2),
  valor    integer not null check (valor >= 0), -- centavos
  frete    integer not null check (frete >= 0),
  situacao text    not null check (situacao in ('aberto', 'pago', 'cancelado')),
  data     text    not null -- AAAA-MM-DD
) strict;
create index if not exists pedidos_cliente on pedidos (cliente);

create table if not exists caixa_de_saida (
  id         text    primary key,
  conteudo   text    not null,
  tentativas integer not null default 0,
  proxima    integer not null, -- quando tentar, em milissegundos
  situacao   text    not null default 'esperando' check (situacao in ('esperando', 'entregue', 'parado'))
) strict;
create index if not exists saida_esperando on caixa_de_saida (proxima) where situacao = 'esperando';
```

O arquivo **só acrescenta**. A loja antiga continua funcionando com ele aplicado, e isso permite que as duas vivam no mesmo banco. O `strict` faz o SQLite recusar um texto em uma coluna de número, o que ele normalmente aceita.

```ts src/infra/banco.ts
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export function abrirBanco(arquivo: string): DatabaseSync {
  const banco = new DatabaseSync(arquivo, { timeout: 3000 }); // espera a vez, porque a loja antiga também grava aqui
  banco.exec("pragma journal_mode = wal");
  banco.exec(readFileSync(new URL("../../migracao/001-abrir-espaco.sql", import.meta.url), "utf8"));
  return banco;
}

export function deUmaVez<T>(banco: DatabaseSync, trabalho: () => T): T {
  banco.exec("begin immediate");
  try {
    const resultado = trabalho();
    banco.exec("commit");
    return resultado;
  } catch (erro) {
    banco.exec("rollback");
    throw erro;
  }
}
```

`deUmaVez` é uma transação: se qualquer passo falhar, todos são desfeitos. O `begin immediate` pede a vez de gravar **logo no começo**, em vez de descobrir no meio que outro chegou antes.

## Um livro, uma pessoa

```ts src/infra/pedidos-sqlite.ts
import { randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import type { Pedidos } from "../aplicacao/portas.ts";
import { deUmaVez } from "./banco.ts";
import { pedidoParaOAntigo } from "./tradutor.ts";

export function pedidosSqlite(banco: DatabaseSync): Pedidos {
  // Enquanto as duas lojas vendem, quem conhece todos os pedidos é a tabela antiga.
  const quantos = banco.prepare("select count(*) n from movto where cli = ? and st <> 9");
  const separar = banco.prepare("update prod set sit = 'V' where cod = ? and sit = 'D'");
  const espelho = banco.prepare("insert into movto (dt, cli, cod_prod, vl, frete, uf, st) values (?, ?, ?, ?, ?, ?, ?)");
  const novo = banco.prepare("insert into pedidos values (?, ?, ?, ?, ?, ?, 'aberto', ?)");
  const saida = banco.prepare("insert into caixa_de_saida (id, conteudo, proxima) values (?, ?, ?)");
  return {
    quantosDe: (cliente) => (quantos.get(cliente) as { n: number }).n,
    fechar: (p, evento) => deUmaVez(banco, () => {
      if (separar.run(p.codigo).changes === 0) return null; // outra pessoa chegou antes
      const numero = Number(espelho.run(...pedidoParaOAntigo(p)).lastInsertRowid); // o número sai de um lugar só
      const dia = p.quando.toLocaleDateString("sv"); // AAAA-MM-DD, no fuso da loja
      novo.run(numero, p.cliente, p.codigo, p.uf, p.cotacao.valor, p.cotacao.frete, dia);
      saida.run(randomUUID(), JSON.stringify(evento(numero)), p.quando.getTime());
      return numero;
    }),
  };
}
```

A linha mais importante é `update prod set sit = 'V' where cod = ? and sit = 'D'`. Perguntar e marcar viraram **um gesto só**. Quando duas pessoas tentam, o banco atende uma e depois a outra. A segunda não encontra nenhuma linha com `sit = 'D'`, `changes` devolve zero, e a venda para ali.

O pedido também é gravado no formato antigo, na linha do `espelho`. Enquanto as duas lojas vendem, a antiga precisa enxergar tudo. Isso inclui o desconto de cliente da casa, que depende da contagem de pedidos.

## Quem entrega

```ts src/infra/entregador.ts
import type { DatabaseSync } from "node:sqlite";
import { setTimeout as esperar } from "node:timers/promises";
import type { Correio, Evento, Relogio } from "../aplicacao/portas.ts";

type Linha = { id: string; conteudo: string; tentativas: number };
const MAXIMO = 8;

// Tira os avisos da caixa e entrega. Pode entregar duas vezes; perder, não perde.
export function entregador(banco: DatabaseSync, correio: Correio, relogio: Relogio) {
  const pegar = banco.prepare("select id, conteudo, tentativas from caixa_de_saida where situacao = 'esperando' and proxima <= ? order by proxima limit 20");
  const entregue = banco.prepare("update caixa_de_saida set situacao = 'entregue' where id = ?");
  const depois = banco.prepare("update caixa_de_saida set tentativas = ?, proxima = ?, situacao = ? where id = ?");

  async function umaVolta(): Promise<number> {
    const linhas = pegar.all(relogio.agora().getTime()) as Linha[];
    await Promise.all(linhas.map(async (l) => {
      try {
        await correio.avisar(JSON.parse(l.conteudo) as Evento, l.id); // a chave é a mesma em toda tentativa
        entregue.run(l.id);
      } catch {
        const n = l.tentativas + 1;
        const pausa = Math.min(60_000, 200 * 2 ** n) * (0.5 + Math.random() / 2);
        depois.run(n, Math.round(relogio.agora().getTime() + pausa), n >= MAXIMO ? "parado" : "esperando", l.id);
      }
    }));
    return linhas.length;
  }
  let ligado = false, fim = Promise.resolve();
  return {
    umaVolta,
    ligar() {
      ligado = true;
      fim = (async () => { while (ligado) if ((await umaVolta()) < 20) await esperar(50); })();
    },
    async desligar() { ligado = false; await fim; },
  };
}
```

```ts src/infra/correio-http.ts
import type { Correio } from "../aplicacao/portas.ts";

export function correioHttp(url: string): Correio {
  return {
    async avisar({ cliente, titulo }, chave) {
      const r = await fetch(url, {
        method: "POST",
        headers: { "idempotency-key": chave },
        body: JSON.stringify({ para: cliente, texto: `Seu livro ${titulo} está separado` }),
        signal: AbortSignal.timeout(2000),
      });
      await r.arrayBuffer();
      if (!r.ok) throw new Error(`correio respondeu ${r.status}`);
    },
  };
}
```

As pausas dobram a cada tentativa e têm um pouco de sorte no tamanho. Sem a sorte, mil avisos atrasados bateriam na porta do correio **no mesmo instante** em que ele voltasse.

A chave é o detalhe que fecha a conta. Imagine que o e-mail saiu e a luz acabou antes de anotar “entregue”. Na volta, o entregador envia de novo, **com a mesma chave**. Um serviço que respeita a `idempotency-key` reconhece o repetido e o ignora. Se o seu não respeita, o cliente recebe dois avisos, o que ainda é melhor do que nenhum.

> [!nao] Olhe para quem parou.
>
> Depois de oito tentativas, o aviso vira `parado`. Com estas pausas, isso acontece em cerca de quarenta segundos de falha seguida, pouco para um serviço de e-mail de verdade: em produção, aumente `MAXIMO` até cobrir algumas horas. Crie também um alarme que conte as linhas paradas. Para recolocá-las na fila, basta um `update` que volte a situação para `esperando` e zere as tentativas.

## O que aconteceu sem o e-mail

Desligamos o correio do laboratório por três segundos, com vinte pessoas comprando:

```text
antiga, correio fora:    0 compras, 418 erros
nova, correio fora:    392 compras,   0 erros
Caixa de saída vazia 7.6 s depois da volta do correio: { avisos: 2935, entregues: 2935 }
```

Nenhum aviso se perdeu. Os últimos chegaram alguns segundos depois da volta, porque estavam no meio da pausa.

> [!atencao] O aviso chega depois
>
> O aviso agora chega **um pouco depois** da compra, e a tela precisa dizer “você vai receber um e-mail”, e não “enviamos um e-mail”. Há uma tabela a mais para limpar e um programa a mais para vigiar. E só pode haver **um entregador ligado**: com dois, os mesmos avisos sairiam em dobro. Para vários ao mesmo tempo, cada um precisaria reservar as linhas antes, como mostra [outbox e inbox no PostgreSQL](/conceitos/outbox-e-inbox-no-postgresql).
