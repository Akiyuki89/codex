> [!definicao]
>
> ***Backfill*** é preencher o novo com o que **já existia** antes de ele nascer. As mudanças de agora chegam por outro caminho; o *backfill* cuida do passado.

> [!analogia] Mudar a biblioteca de lugar
>
> Cinquenta mil livros. Fechar por um mês e levar tudo de uma vez? Melhor **uma estante por noite**, com um marcador: "parei na letra F". Se chover, continua amanhã. E os livros que chegam hoje já vão direto para o prédio novo.

```animacao
estante-por-noite-arq
```

## O laço

```js copia.mjs
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync("loja.db");
db.exec(`DROP TABLE IF EXISTS antigo; DROP TABLE IF EXISTS novo; DROP TABLE IF EXISTS marcador;
  CREATE TABLE antigo (id INTEGER PRIMARY KEY, valor REAL);
  CREATE TABLE novo (id INTEGER PRIMARY KEY, centavos INTEGER);
  CREATE TABLE marcador (parei INTEGER); INSERT INTO marcador VALUES (0);
  WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 10000) INSERT INTO antigo SELECT i, i / 100.0 FROM n;
  INSERT INTO novo VALUES (4200, 999999);   -- este já chegou pelo caminho das novidades`);

function umLote(tamanho) {
  const { parei } = db.prepare("SELECT parei FROM marcador").get();
  db.exec("BEGIN");
  const linhas = db.prepare("SELECT id, valor FROM antigo WHERE id > ? ORDER BY id LIMIT ?").all(parei, tamanho);
  const poe = db.prepare("INSERT INTO novo VALUES (?, ?) ON CONFLICT(id) DO NOTHING");  // não apaga o mais novo
  for (const l of linhas) poe.run(l.id, Math.round(l.valor * 100));
  if (linhas.length) db.prepare("UPDATE marcador SET parei = ?").run(linhas.at(-1).id); // na mesma transação
  db.exec("COMMIT");
  return linhas.length;
}
export function copia({ tamanho = 1000, parar = Infinity } = {}) {
  let lotes = 0; while (lotes < parar && umLote(tamanho)) lotes++;
  const conta = (q) => db.prepare(q).get().n;
  console.log(`${lotes} lotes; marcador em ${conta("SELECT parei n FROM marcador")}; novo tem ${conta("SELECT count(*) n FROM novo")} linhas`);
}
copia({ parar: 4 });   // alguém desligou a máquina
copia();               // e continuou depois
console.log("a linha 4200 continua com o valor mais novo:", db.prepare("SELECT centavos FROM novo WHERE id = 4200").get().centavos);
```

O resultado:

```text saída
4 lotes; marcador em 4000; novo tem 4001 linhas
6 lotes; marcador em 10000; novo tem 10000 linhas
a linha 4200 continua com o valor mais novo: 999999
```

Quatro detalhes fazem diferença:

1. `id > parei`, e não "pule 4.000 linhas": pular fica mais lento a cada lote.
2. O marcador anda **na mesma transação** da cópia.
3. `DO NOTHING` respeita o que já chegou por outro caminho.
4. Rodar de novo não estraga nada.

## Quanto tempo vai levar?

```js tempo.mjs
const linhas = 40_000_000, lote = 2000;
for (const [ms, pausa] of [[40, 0], [40, 60], [40, 200]]) {
  const horas = (linhas / lote) * (ms + pausa) / 3_600_000;
  console.log(`lote de ${ms} ms com pausa de ${String(pausa).padStart(3)} ms: ${horas.toFixed(1)} h, banco ocupado ${Math.round(100 * ms / (ms + pausa))}% do tempo`);
}
```

O resultado:

```text saída
lote de 40 ms com pausa de   0 ms: 0.2 h, banco ocupado 100% do tempo
lote de 40 ms com pausa de  60 ms: 0.6 h, banco ocupado 40% do tempo
lote de 40 ms com pausa de 200 ms: 1.3 h, banco ocupado 17% do tempo
```

Pouco mais de uma hora com pausa folgada, para 40 milhões de linhas. Não há motivo para pressa. **A pausa** é o que deixa a loja respirar.

## O freio

```ramos
Antes de cada lote, pergunte
O banco está mais lento que o normal? -> Dobre a pausa
A réplica está ficando para trás? -> Pare até ela alcançar
É hora do almoço, com a loja cheia? -> Durma até as 14h
Tudo calmo? -> Siga
```

## A ordem certa

**Passado e presente sem buraco**

```fluxo
Ligue primeiro o caminho das novidades
Só então comece a copiar o passado
O que mudou no meio chega pelos dois, e vale o mais novo
Acabou? Confira
```

Ao contrário (copiar e só depois ligar as novidades), tudo o que mudou durante a cópia se perde.

> [!sim] Mostre o andamento
>
> "62%, faltam 3 horas, 0 erros". Quem está de plantão precisa saber que aquilo é seu, e que dá para parar.

> [!nao] Linha estranha no meio
>
> Um valor `"12,50"` com vírgula para o programa às 3h da manhã. Anote a linha ruim em uma tabela à parte e siga; no fim, trate as 17 que sobraram.

> [!atencao] Dois trabalhadores?
>
> Dá para dividir por faixas de número e copiar em paralelo. Quase nunca precisa, e dobra o peso no banco.
