> [!definicao]
>
> O ElastiCache não sabe nada sobre o seu banco. Quem decide **o que** entra no cache, **quando** vence e **como** se atualiza é o seu programa. Essas decisões se repetem em todo sistema e ganharam nome: são os **padrões de cache**.

> [!analogia] O papelzinho de preços no balcão
>
> O preço oficial está no sistema, lá no escritório. Mas a Neide anota os mais pedidos num **papelzinho** no balcão. Perguntaram o preço da uva? Está no papel, responde na hora. Não está? Ela vai ao escritório, volta e **anota**. O perigo é conhecido: o preço mudou, e o papel continua com o velho.

```animacao
papelzinho-de-precos-aws
```

## Os padrões, lado a lado

| Padrão | Quem grava no cache | Bom para | O risco |
|---|---|---|---|
| **Cache-aside** (*lazy loading*) | quem leu e não achou | quase tudo | a primeira leitura é lenta |
| **Write-through** | quem gravou no banco | o que é lido logo depois | guarda o que ninguém lê |
| **Write-behind** | grava no cache; o banco vem depois | contadores de visita | perde dados se o cache cair |

Comece pelo primeiro. Ele tem uma qualidade rara: **se o cache cair, o sistema continua**, só que mais lento.

## Cache-aside, com prazo e sem fila na porta

```js catalogo.js
import { createClient } from "redis";
import pg from "pg";

export const cache = createClient({ url: process.env.CACHE_URL });
cache.on("error", () => {});
export const banco = new pg.Pool({
  host: process.env.BANCO_HOST, port: process.env.BANCO_PORTA, database: process.env.BANCO_NOME,
  user: process.env.BANCO_USUARIO, password: process.env.BANCO_SENHA, max: 50,
});
export const conta = { banco: 0 };
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function doBanco(id) {
  conta.banco++;                                   // a consulta cara, de 200 ms
  const r = await banco.query("SELECT id, nome, preco, pg_sleep(0.2)::text AS _ FROM cestas WHERE id = $1", [id]);
  const { _, ...cesta } = r.rows[0];
  return cesta;
}

export async function buscar(id) {
  const chave = `cesta:${id}`;
  const achou = await cache.get(chave);
  if (achou) return JSON.parse(achou);
  const cesta = await doBanco(id);
  const prazo = 300 + Math.floor(Math.random() * 60);      // 5 a 6 minutos
  await cache.set(chave, JSON.stringify(cesta), { EX: prazo });
  return cesta;
}

export async function buscarComTrava(id) {
  const chave = `cesta:${id}`;
  for (let i = 0; i < 40; i++) {
    const achou = await cache.get(chave);
    if (achou) return JSON.parse(achou);
    const minha = await cache.set(`trava:${chave}`, "1", { NX: true, PX: 2000 });
    if (minha) {
      const cesta = await doBanco(id);
      await cache.set(chave, JSON.stringify(cesta), { EX: 300 });
      await cache.del(`trava:${chave}`);
      return cesta;
    }
    await espera(50);                                // outro já foi buscar
  }
  return doBanco(id);                                // cansou de esperar
}
```

O teste faz uma leitura, outra logo depois e, por fim, cem ao mesmo tempo com o cache vazio:

```js teste.js
import { cache, banco, conta, buscar, buscarComTrava } from "./catalogo.js";
await cache.connect();
const cronometro = async (nome, fn) => {
  conta.banco = 0;
  const t = performance.now();
  await fn();
  console.log(nome.padEnd(30), `${Math.round(performance.now() - t)} ms`.padStart(8), ` idas ao banco: ${conta.banco}`);
};
const cem = (fn) => () => Promise.all(Array.from({ length: 100 }, () => fn(1)));

await cronometro("1ª leitura", () => buscar(1));
await cronometro("2ª leitura", () => buscar(1));
await cache.del("cesta:1");
await cronometro("100 juntas, sem trava", cem(buscar));
await cache.del("cesta:1");
await cronometro("100 juntas, com trava", cem(buscarComTrava));
await cache.quit(); await banco.end();
```

```text saída em um computador comum, com PostgreSQL e Valkey locais
1ª leitura                       226 ms  idas ao banco: 1
2ª leitura                         0 ms  idas ao banco: 0
100 juntas, sem trava            468 ms  idas ao banco: 100
100 juntas, com trava            209 ms  idas ao banco: 1
```

Sem trava, as cem pessoas não acharam nada no cache e foram **todas** ao banco. Isso se chama *cache stampede*, o estouro da boiada. Acontece na hora em que vence a chave mais procurada, e é assim que um site cai às 20h em ponto.

Com a trava, **uma** foi buscar, e as outras esperaram alguns milissegundos.

`NX` quer dizer "só grave se ainda não existir". `PX: 2000` faz a trava vencer sozinha em dois segundos, caso o dono dela morra no caminho.

## Quando o dado muda

**Mudar o preço sem deixar o papel velho**

```fluxo
Grava no banco | o preço oficial muda primeiro
Apaga a chave | DEL cesta:1
Próxima leitura | não acha, busca o preço novo e guarda
```

**Apague**, não regrave. Se duas pessoas mudam o preço juntas, a ordem de chegada ao cache pode ser a contrária da do banco, e o valor velho ficaria lá. Apagar duas vezes não faz mal nenhum. Veja mais em [invalidar o cache](/conceitos/invalidar-o-cache-no-redis).

## O prazo é a sua rede de proteção

Mesmo com a invalidação certa, um dia ela vai falhar. O prazo garante que o erro **acaba sozinho**.

| Dado | Prazo comum |
|---|---|
| preço e estoque na vitrine | 30 segundos a 5 minutos |
| nome e foto do produto | horas |
| sessão de quem entrou | o tempo da sessão |
| "não existe" | 30 segundos |

O último caso é esquecido: se alguém pede mil vezes um produto que não existe, são mil idas ao banco. Guarde também a resposta vazia.

O **sorteio** no prazo evita que mil chaves criadas juntas vençam no mesmo segundo.

## Está valendo a pena?

O ElastiCache publica `CacheHits` e `CacheMisses` no [CloudWatch](/conceitos/metricas-do-cloudwatch). A conta:

```text taxa de acerto
acertos ÷ (acertos + erros)
```

Não existe um número mágico. Mas um cache que acerta metade das vezes merece a pergunta: o prazo está curto demais, ou esses dados são pouco repetidos?

> [!atencao] O cache não é o lugar de conferir estoque
>
> A vitrine pode mostrar "restam 3" com um minuto de atraso. A **venda**, não. Na hora de fechar o pedido, confira e baixe o estoque **no banco**, em uma operação só. Quem vende pelo número do cache vende o que já acabou.
