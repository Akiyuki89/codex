> [!definicao]
>
> O mapa de cada sessão mora em **um** [Durable Object](/conceitos/durable-objects). Todos os cliques daquela sessão, do mundo inteiro, chegam ao mesmo objeto. Ele atende um, decide, grava, e só então olha o seguinte. Venda dupla deixa de ser possível.

> [!analogia] O garçom com a única caneta
>
> No quadro de reservas do restaurante só se escreve com **uma caneta**, e ela fica com o garçom. Dez clientes gritam "mesa 4!". Ele ouve o primeiro, escreve, e aos outros aponta o quadro. Ninguém precisou combinar nada, porque **a caneta é uma só**.

```animacao
unica-caneta-cloudflare
```

## Por que o D1 não resolve sozinho

Na [receita da loja](/conceitos/loja-em-promocao-na-cloudflare), um `UPDATE ... WHERE n > 0` bastou para contar geladeiras. Aqui a decisão é maior: até quatro lugares, **todos ou nenhum**, limite por pessoa e reserva com prazo. Um objeto deixa essa lógica em código normal, sem se preocupar com quem chegou junto.

## O objeto

```js src/adaptadores/mapa-de-assentos.js
import { DurableObject } from "cloudflare:workers";
import { confirmar, estaLivre, reservar, soltar } from "../dominio/assentos.js";

export class MapaDeAssentos extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS assento (
      codigo TEXT PRIMARY KEY, estado TEXT NOT NULL DEFAULT 'livre',
      pessoa TEXT, pedido TEXT, ate INTEGER) WITHOUT ROWID`);
    // o disco manda; a memória é uma cópia, para não reler tudo a cada pedido
    this.mapa = new Map(this.sql.exec("SELECT * FROM assento").toArray().map((a) => [a.codigo, a]));
  }

  // na primeira vez, monta as cadeiras conforme a planta
  #abrir({ fileiras, colunas }) {
    if (this.mapa.size) return;
    this.ctx.storage.transactionSync(() => {
      for (let f = 0; f < fileiras; f++)
        for (let c = 1; c <= colunas; c++)
          this.sql.exec("INSERT INTO assento (codigo) VALUES (?)", String.fromCharCode(65 + f) + c);
    });
    for (const a of this.sql.exec("SELECT * FROM assento")) this.mapa.set(a.codigo, a);
  }

  ver(planta) {
    this.#abrir(planta);
    const agora = Date.now();
    const ocupados = [...this.mapa.values()].filter((a) => !estaLivre(a, agora)).map((a) => a.codigo);
    return { total: this.mapa.size, ocupados };
  }

  async reservar({ planta, ...pedido }) {
    this.#abrir(planta);
    const r = reservar(this.mapa, { ...pedido, agora: Date.now() });
    if (!r.ok) return r;
    this.#gravar(r.mudancas);
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(r.ate);
    return { ok: true, ate: r.ate, assentos: r.mudancas.map((m) => m.codigo) };
  }

  confirmar(pedido) {
    const r = confirmar(this.mapa, { pedido });
    if (r.ok) this.#gravar(r.mudancas);
    return { ok: r.ok, motivo: r.motivo };
  }

  soltar(pedido) {
    this.#gravar(soltar(this.mapa, { pedido }).mudancas);
  }

  async alarm() {
    const agora = Date.now();
    const reservas = [...this.mapa.values()].filter((a) => a.estado === "reservado");
    const vencidas = new Set(reservas.filter((a) => a.ate <= agora).map((a) => a.pedido));
    for (const pedido of vencidas) this.soltar(pedido);
    const proxima = Math.min(...reservas.filter((a) => a.ate > agora).map((a) => a.ate));
    if (Number.isFinite(proxima)) await this.ctx.storage.setAlarm(proxima);
  }

  #gravar(mudancas) {
    this.ctx.storage.transactionSync(() => {
      for (const m of mudancas)
        this.sql.exec(
          "UPDATE assento SET estado = ?, pessoa = ?, pedido = ?, ate = ? WHERE codigo = ?",
          m.estado, m.pessoa, m.pedido, m.ate, m.codigo,
        );
    });
    for (const m of mudancas) this.mapa.set(m.codigo, m); // só depois de o disco aceitar
  }
}

export const mapasDO = (binding) => ({ da: (sessao) => binding.getByName(sessao) });
```

A regra veio pronta do [domínio](/conceitos/ingressos-arquitetura). O objeto só cuida de **guardar** e de **despertar**.

## Quatro detalhes que evitam desastre

**O disco primeiro.** O `#gravar` escreve no SQLite dentro de uma transação e só depois muda a memória. Na ordem contrária, uma falha de disco deixaria a memória dizendo "vendido" e o disco, "livre".

**Nada de `await` entre olhar e gravar.** Do `reservar` do domínio até o `#gravar`, não há espera. É aí que outro pedido poderia entrar. A chamada ao alarme vem depois, com o lugar já garantido.

**O alarme é só faxina.** `estaLivre` já trata reserva vencida como livre. Se o alarme atrasar, ninguém fica sem lugar.

**A planta chega junto.** Na primeira visita, o objeto monta as cadeiras com o tamanho que veio do D1. Não é preciso um passo de "preparar a sessão".

## Cem cliques, um lugar

Um Worker de prova, só para chamar o objeto direto:

```js prova.js
export { MapaDeAssentos } from "./src/adaptadores/mapa-de-assentos.js";

const planta = { fileiras: 2, colunas: 10 };
export default {
  async fetch(pedido, env) {
    const { sessao, ...dados } = await pedido.json();
    const mapa = env.MAPAS.getByName(sessao);
    return Response.json(dados.assentos ? await mapa.reservar({ ...dados, planta }) : await mapa.ver(planta));
  },
};
```

```js corrida.mjs
const pede = (corpo) =>
  fetch(process.env.U, { method: "POST", body: JSON.stringify({ sessao: "s1", ...corpo }) }).then((r) => r.json());
const resumo = (lista) => {
  const conta = {};
  for (const r of lista) conta[r.ok ? "conseguiu" : r.motivo] = (conta[r.ok ? "conseguiu" : r.motivo] ?? 0) + 1;
  return JSON.stringify(conta);
};

const cem = Array.from({ length: 100 }, (_, i) => pede({ assentos: ["A1"], pessoa: `p${i}`, pedido: `n${i}` }));
console.log("cem no A1:       ", resumo(await Promise.all(cem)));

const par = [["B1", "B2"], ["B2", "B3"]].map((assentos, i) => pede({ assentos, pessoa: `q${i}`, pedido: `m${i}` }));
console.log("dois casais no B2:", resumo(await Promise.all(par)));

const gula = Array.from({ length: 6 }, (_, i) => pede({ assentos: [`A${i + 2}`], pessoa: "robô", pedido: `r${i}` }));
console.log("seis de uma vez: ", resumo(await Promise.all(gula)));
console.log("ocupados:        ", (await pede({})).ocupados.join(" "));
```

```text simulação local
cem no A1:        {"A1 já foi":99,"conseguiu":1}
dois casais no B2: {"conseguiu":1,"B2 já foi":1}
seis de uma vez:  {"conseguiu":4,"são 4 por pessoa":2}
ocupados:         A1 A2 A3 A4 A5 B1 B2
```

- No A1, um conseguiu e noventa e nove ouviram a verdade.
- Os casais disputavam o B2. Um levou os **dois** lugares; o outro não ficou com meio par.
- O "robô" pediu seis de uma vez, em pedidos separados, e parou no quarto.

## Um objeto por sessão, e não um para tudo

```ramos
Quantos objetos criar?
Um para o site inteiro -> todas as sessões na mesma fila; ruim
Um por sessão -> cada show tem a sua fila; bom
Um por assento -> reservar quatro juntos vira um problema; ruim
```

O tamanho certo é o da **decisão**: reservar envolve vários assentos de uma sessão, e nunca duas sessões.

## E num estádio?

Com 60 mil lugares e abertura às dez, um objeto só pode não dar conta. A saída é **um objeto por setor**: `show-9:arquibancada-norte`. A pessoa escolhe o setor antes do lugar, como já faz na vida real. O preço é que ninguém compra lugares em dois setores no mesmo pedido.

> [!nao] O objeto mora num lugar só
>
> Ele nasce perto de quem chamou primeiro e não se muda. Em dezembro de 2026, a documentação dizia que objetos **não nasciam na América do Sul**. Cada clique de um brasileiro atravessa o oceano, coisa de um décimo de segundo ou mais. Para reservar, está ótimo. Para desenhar o mapa a cada segundo, use o [cache](/conceitos/ingressos-desempenho).

> [!atencao] Troque a trava pela fila
>
> Trava se esquece aberta, e testar é um sofrimento. Se cada disputa tem **um endereço**, a fila se forma sozinha, e o código continua reto.
