> [!definicao]
>
> **Arquitetura limpa** é um jeito de arrumar as pastas para que as **regras** (quem pode reservar, quando vence) não dependam das **ferramentas** (D1, Workers, a empresa de pagamento). As setas apontam para dentro: a ferramenta conhece a regra, e a regra não conhece ninguém.

> [!analogia] A receita e o fogão
>
> "Asse até dourar" vale para fogão a gás, elétrico ou a lenha. A receita **não menciona a marca**. Quem troca de fogão não reescreve o livro. Um livro que diz "gire o botão 3 do modelo X até o clique" vai para o lixo junto com o fogão.

```animacao
receita-e-o-fogao-cloudflare
```

## As pastas

```arvore
ingressos/
  src/
    dominio/ (as regras, só contas)
      assentos.js
      fila.js
    casos/ (a história de cada ação)
      comprar.js
      concluir.js
    adaptadores/ (uma ferramenta por arquivo)
      catalogo-d1.js
      lembrado.js
      pedidos-d1.js
      mapa-de-assentos.js
      cobrancas.js
      pagamento.js
      turnstile.js
      porta.js
      assinatura.js
      visita.js
    rotas/ (traduz HTTP para casos)
    pecas.js (quem ocupa cada papel)
    cobranca.js (o Workflow)
    index.js (a entrada)
  migrations/
  testes/
  public/ (a página)
```

## Quem pode conhecer quem

| Pasta | Pode usar | Nunca usa |
| --- | --- | --- |
| `dominio` | Só ela mesma | Tudo o que está fora |
| `casos` | `dominio` | Banco, HTTP, `env` |
| `adaptadores` | `dominio` e pacotes | `rotas` |
| `rotas`, `index`, `cobranca` | Tudo | |

## O miolo: as regras

Leia sem pressa. Não há `await`, `fetch` nem SQL. O mapa entra, uma **decisão** sai:

```js src/dominio/assentos.js
// Regras do mapa de assentos. Nada aqui sabe o que é HTTP, banco ou Cloudflare.
export const PRAZO_MS = 12 * 60_000;
export const POR_PESSOA = 4;

export const estaLivre = (a, agora) =>
  a.estado === "livre" || (a.estado === "reservado" && a.ate <= agora);

export function reservar(mapa, { assentos, pessoa, pedido, agora }) {
  const pedidos = [...new Set(assentos)];
  if (pedidos.length === 0) return { ok: false, motivo: "escolha um assento" };

  let meus = 0;
  for (const a of mapa.values()) if (a.pessoa === pessoa && !estaLivre(a, agora)) meus++;
  if (meus + pedidos.length > POR_PESSOA) return { ok: false, motivo: `são ${POR_PESSOA} por pessoa` };

  for (const codigo of pedidos) {
    const a = mapa.get(codigo);
    if (!a) return { ok: false, motivo: `${codigo} não existe` };
    if (!estaLivre(a, agora)) return { ok: false, motivo: `${codigo} já foi` };
  }
  const ate = agora + PRAZO_MS;
  return { ok: true, ate, mudancas: pedidos.map((codigo) => ({ codigo, estado: "reservado", pessoa, pedido, ate })) };
}

export function confirmar(mapa, { pedido }) {
  const meus = [...mapa.values()].filter((a) => a.pedido === pedido);
  if (meus.length === 0) return { ok: false, motivo: "a reserva venceu e outra pessoa pegou" };
  return { ok: true, mudancas: meus.map((a) => ({ ...a, estado: "vendido", ate: null })) };
}

export function soltar(mapa, { pedido }) {
  const meus = [...mapa.values()].filter((a) => a.pedido === pedido && a.estado === "reservado");
  return { ok: true, mudancas: meus.map(({ codigo }) => ({ codigo, estado: "livre", pessoa: null, pedido: null, ate: null })) };
}
```

Repare em três escolhas:

- **`agora` vem de fora.** A regra não olha o relógio, e por isso dá para testar "doze minutos depois" sem esperar.
- **Ela devolve `mudancas`** em vez de alterar o mapa. Quem chama grava no disco primeiro e só então aceita.
- **Reserva vencida conta como livre.** Não depende de uma faxina ter passado.

## A história: comprar

```js src/casos/comprar.js
// Um caso de uso conta a história. As ferramentas chegam prontas, de fora.
export async function comprar({ sessao, assentos, pessoa }, { catalogo, mapas, pedidos, cobrancas, novoId }) {
  const dados = await catalogo.sessao(sessao);
  if (!dados) return { ok: false, motivo: "sessão não existe" };

  const pedido = novoId();
  const mapa = mapas.da(sessao);
  const reserva = await mapa.reservar({ assentos, pessoa, pedido, planta: dados });
  if (!reserva.ok) return reserva;

  const total = dados.preco * reserva.assentos.length;
  try {
    await pedidos.criar({ pedido, sessao, pessoa, total, assentos: reserva.assentos });
    await cobrancas.abrir({ pedido, sessao, total });
  } catch (erro) {
    await mapa.soltar(pedido); // algo falhou depois da reserva: devolve o lugar
    throw erro;
  }
  return { ok: true, pedido, total };
}
```

Leia em voz alta: acha a sessão, reserva, anota, cobra. Se algo falhar depois da reserva, devolve o lugar. As ferramentas chegam no **segundo parâmetro**, e o caso de uso não sabe de onde vieram.

## Quem ocupa cada papel

```js src/pecas.js
import { catalogoD1 } from "./adaptadores/catalogo-d1.js";
import { lembrado } from "./adaptadores/lembrado.js";
import { pedidosD1 } from "./adaptadores/pedidos-d1.js";
import { mapasDO } from "./adaptadores/mapa-de-assentos.js";
import { cobrancasWorkflow } from "./adaptadores/cobrancas.js";
import { pagamentoHttp } from "./adaptadores/pagamento.js";
import { turnstile } from "./adaptadores/turnstile.js";

// O único lugar que sabe qual ferramenta ocupa cada papel.
export const pecas = (env) => ({
  catalogo: lembrado(catalogoD1(env.DB)),
  pedidos: pedidosD1(env.DB),
  mapas: mapasDO(env.MAPAS),
  cobrancas: cobrancasWorkflow(env.COBRANCAS),
  pagamento: pagamentoHttp(env.PAGAMENTO_URL),
  porteiro: turnstile(env.TURNSTILE_URL, env.TURNSTILE_SEGREDO),
  novoId: () => crypto.randomUUID(),
});
```

Trocar o D1 por Postgres é escrever `pedidos-postgres.js` e mudar **uma linha** aqui.

## O vigia

Regra que ninguém confere dura um mês. Este programa lê os `import` e reclama:

```js testes/regra.mjs
// Ninguém de dentro pode importar de fora. Este programa confere, arquivo por arquivo.
import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const PODE = {
  dominio: ["dominio"],
  casos: ["dominio", "casos"],
  adaptadores: ["dominio", "adaptadores", "pacote"],
};
let erros = 0;
for (const [pasta, permitidas] of Object.entries(PODE)) {
  const arquivos = globSync(`src/${pasta}/*.js`);
  for (const arquivo of arquivos) {
    for (const [, alvo] of readFileSync(arquivo, "utf8").matchAll(/from "([^"]+)"/g)) {
      const destino = alvo.startsWith(".") ? (join(dirname(arquivo), alvo).split("/")[1]) : "pacote";
      if (permitidas.includes(destino)) continue;
      erros++;
      console.log(`${arquivo} não pode usar ${alvo}`);
    }
  }
  console.log(`${pasta.padEnd(12)} ${arquivos.length} arquivos conferidos`);
}
console.log(erros ? `${erros} quebra(s) da regra` : "a regra está de pé");
process.exitCode = erros ? 1 : 0;
```

```text a fronteira hoje
dominio      2 arquivos conferidos
casos        2 arquivos conferidos
adaptadores  10 arquivos conferidos
a regra está de pé
```

E se alguém, com pressa, puser uma consulta no meio da regra?

```text com um import proibido
src/dominio/fila.js não pode usar ../adaptadores/pedidos-d1.js
dominio      2 arquivos conferidos
casos        2 arquivos conferidos
adaptadores  10 arquivos conferidos
1 quebra(s) da regra
```

O programa termina com erro, e a esteira de entrega para ali.

## Vale para todo projeto?

```ramos
Preciso de tantas pastas?
Um redirecionamento ou webhook -> não, um arquivo resolve
Três rotas que só leem o banco -> rotas e adaptador bastam
Há regra que custa dinheiro se errar -> sim, separe
```

> [!nao] Camada demais também atrapalha
>
> Não crie uma interface para cada função, nem um arquivo que só repassa. O teste é honesto: se a pasta `dominio` está vazia, o seu sistema não precisava desta divisão.

> [!atencao] Pergunte o que muda junto
>
> Preço da nuvem, nome da empresa de pagamento e formato do cookie mudam por motivos **diferentes** da regra "quatro por pessoa". Coisas que mudam por motivos diferentes moram em arquivos diferentes.
