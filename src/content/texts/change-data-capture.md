> [!definicao]
>
> ***Change Data Capture*** (CDC), a **captura de mudanças**, é acompanhar o diário interno do banco e repassar cada inclusão, mudança e exclusão para outro sistema.

> [!analogia] A fita do caixa
>
> Todo caixa de mercado imprime uma **fita** com cada venda, na ordem. Para saber o que saiu, o dono não precisa ficar atrás de cada atendente perguntando. Ele lê a fita. Se um atendente esquecer de contar algo, a fita não esquece.

```animacao
fita-do-caixa-arq
```

## De onde vem a fita

Todo banco sério escreve a mudança em um **diário** antes de confirmar, para não perder nada se faltar luz. No PostgreSQL ele se chama WAL; no MySQL, binlog; no MongoDB, oplog. A captura é mais um leitor desse diário.

## Um diário de brinquedo

O SQLite não tem uma captura pronta, então imitamos com gatilhos, que escrevem em uma tabela a cada mudança:

```js diario.mjs
import { DatabaseSync } from "node:sqlite";
const antigo = new DatabaseSync(":memory:"), novo = new Map();
antigo.exec(`CREATE TABLE prato (id INTEGER PRIMARY KEY, nome TEXT, preco INTEGER);
  CREATE TABLE diario (pos INTEGER PRIMARY KEY, op TEXT, id INTEGER, nome TEXT, preco INTEGER);
  CREATE TRIGGER i AFTER INSERT ON prato BEGIN INSERT INTO diario (op, id, nome, preco) VALUES ('incluiu', new.id, new.nome, new.preco); END;
  CREATE TRIGGER u AFTER UPDATE ON prato BEGIN INSERT INTO diario (op, id, nome, preco) VALUES ('mudou', new.id, new.nome, new.preco); END;
  CREATE TRIGGER d AFTER DELETE ON prato BEGIN INSERT INTO diario (op, id) VALUES ('apagou', old.id); END;`);

let posicao = 0;                                            // o leitor lembra onde parou
function le() {
  for (const m of antigo.prepare("SELECT * FROM diario WHERE pos > ? ORDER BY pos").all(posicao)) {
    if (m.op === "apagou") novo.delete(m.id); else novo.set(m.id, `${m.nome} R$ ${m.preco}`);
    console.log(`  ${m.pos} ${m.op} ${m.id}`); posicao = m.pos;
  }
}
antigo.exec("INSERT INTO prato VALUES (1, 'Feijoada', 32), (2, 'Lasanha', 28)");
console.log("primeira leitura"); le();
antigo.exec("UPDATE prato SET preco = 35 WHERE id = 1; DELETE FROM prato WHERE id = 2"); // feito à mão, por fora do sistema
console.log("segunda leitura"); le();
console.log("o novo ficou:", [...novo.values()]);
```

O resultado:

```text saída
primeira leitura
  1 incluiu 1
  2 incluiu 2
segunda leitura
  3 mudou 1
  4 apagou 2
o novo ficou: [ 'Feijoada R$ 35' ]
```

A mudança feita **à mão** no banco chegou igual. Com escrita dupla no código, ela teria se perdido.

## Captura ou outbox?

| | Captura | Outbox |
| --- | --- | --- |
| Mexe no código antigo | Não | Sim |
| Pega mudança manual | Sim | Não |
| Diz **o que mudou** | "Linha 7: situacao = X" | "Pedido cancelado pelo cliente" |
| Amarra quem lê | Às tabelas do antigo | Ao recado combinado |

Os dois se juntam bem: a captura lê a **tabela de saída** e entrega os recados.

## Como começa

**Da foto ao diário**

```fluxo
A ferramenta marca a posição atual do diário
Copia todas as linhas que já existem
Volta à marca e aplica tudo o que mudou desde então
Alcançou o presente: segue ao vivo
```

É o mesmo cuidado do [backfill](/conceitos/backfill-em-lotes), já resolvido pela ferramenta. As conhecidas são o Debezium, os serviços de migração das nuvens e a replicação que já vem no banco.

## O que vigiar

```ramos
Algo estranho com a captura?
O leitor parou, e o disco do banco enche -> O diário fica guardado esperando por ele: alarme já
O atraso cresce -> O destino não dá conta: lotes maiores ou mais leitores
Coluna mudou de nome no antigo -> Combine com Expandir e contrair
Sumiu uma linha no novo -> Ele trata exclusões?
```

O primeiro galho derruba **o banco principal**. Um leitor esquecido, de um teste do mês passado, é o bastante. Remova o que não usa.

> [!sim] Leia de uma cópia
>
> Quando o banco permite, conecte a captura a uma réplica e deixe o principal em paz.

> [!nao] Virar contrato sem querer
>
> Se dez sistemas leem o diário da tabela `CD_CLI`, você nunca mais poderá mudá-la. Traduza na saída, com uma [camada anticorrupção](/conceitos/anti-corruption-layer-na-migracao).

> [!atencao] Com um banco de verdade
>
> O artigo [CDC no PostgreSQL](/conceitos/cdc-no-postgresql) mostra a versão real, com comandos.
