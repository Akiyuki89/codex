> [!definicao]
>
> Disco e conexões são **vagas**. Enquanto sobram, ninguém pensa neles. Quando a última acaba, tudo que dependia de uma vaga falha no mesmo segundo, sem aviso. Nos dois casos, o conserto rápido é aumentar, e o conserto de verdade é descobrir **quem ocupa e não devolve**.

> [!analogia] O estacionamento do mercado
>
> São cem vagas. Um dia o movimento dobra, e **falta vaga**: justo. Noutro dia há dez clientes na loja e o pátio está lotado. Foram olhar: noventa carros são de gente que **parou e foi passear**. Construir mais vagas dá mais lugar para quem foi passear.

```animacao
vagas-do-mercado-aws
```

## Disco cheio na instância

```bash sintoma.sh
echo "pedido 1482" > /dev/full
```

```text a mensagem, provocada com um dispositivo que finge estar cheio
echo: write error: No space left on device
```

O banco para de gravar, o login falha, e às vezes nem dá para entrar na máquina. Procure do maior para o menor:

```bash exemplo para a sua instância
df -h /                                        # quanto falta
df -i /                                        # acabou o espaço ou a QUANTIDADE de arquivos?
sudo du -xh / --max-depth=2 | sort -h | tail   # quem ocupa
```

Os suspeitos de sempre: registros em `/var/log` sem rotação, imagens velhas do Docker (`docker system df`), pacotes em cache e despejos de memória.

### Apaguei, e o espaço não voltou

Um clássico. O registro de 20 GB foi apagado, e o `df` não mudou. O programa ainda está com o arquivo **aberto**:

```py aberto.py
import os

arquivo = open("registro.log", "wb")
arquivo.write(b"x" * 50_000_000)
arquivo.flush()
os.remove("registro.log")

print("aparece na pasta?      ", os.path.exists("registro.log"))
print("quem ainda segura:     ", os.path.basename(os.readlink(f"/proc/self/fd/{arquivo.fileno()}")))
print("espaço ainda ocupado:  ", os.fstat(arquivo.fileno()).st_blocks * 512 // 1_000_000, "MB")
```

O resultado:

```text saída
aparece na pasta?       False
quem ainda segura:      registro.log (deleted)
espaço ainda ocupado:   50 MB
```

Ache o dono com `sudo lsof +L1` e reinicie **esse programa**. Para um registro em uso, esvazie em vez de apagar: `truncate -s 0 registro.log`.

### Aumentar sem parar

O volume cresce [com a máquina ligada](/conceitos/aumentar-um-volume-do-ebs-sem-parar), em três passos: o volume, a partição, o sistema de arquivos. Quem esquece os dois últimos paga por um espaço que não aparece. Um volume do EBS **não diminui** depois.

## Disco cheio no RDS

O estado vira `storage-full`, e o banco pode ficar fora do ar. Aumente o armazenamento com `modify-db-instance`. Para não repetir, ligue o **aumento automático**:

- ele age quando sobra 10% ou menos, por pelo menos cinco minutos;
- aceita no máximo quatro mudanças em 24 horas, então uma carga gigante ainda pode estourar;
- tem um teto que **você** define.

No PostgreSQL, o espaço pode estar com um vilão escondido: um **slot de replicação** abandonado. O banco guarda o histórico inteiro esperando um leitor que não volta.

```sql quem está segurando histórico
SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS guardado
FROM pg_replication_slots;
```

## Banco sem conexão

O banco tem um número máximo de conexões. No RDS para PostgreSQL, ele sai da memória:

```py teto.py
for gb in (1, 2, 4, 8, 16):
    print(f"{gb:>2} GB de memória: até {min(gb * 2**30 // 9_531_392, 5000):>5} conexões")
```

O resultado:

```text saída
 1 GB de memória: até   112 conexões
 2 GB de memória: até   225 conexões
 4 GB de memória: até   450 conexões
 8 GB de memória: até   901 conexões
16 GB de memória: até  1802 conexões
```

Na prática fica um pouco abaixo, porque parte da memória é do sistema. Agora a conta do outro lado: **cópias × tamanho do pool**. Dez tasks com pool de 20 são 200 conexões, mesmo sem ninguém usando.

Em um PostgreSQL de verdade, criamos um usuário com **5** vagas e mandamos 20 clientes ao mesmo tempo:

```js vagas.cjs
const { Client, Pool } = require("pg");
const banco = { host: process.env.BANCO_HOST, port: process.env.BANCO_PORTA, database: process.env.BANCO_NOME, user: "loja", password: "loja" };

const conta = async (nome, pedidos) => {
  const r = await Promise.allSettled(pedidos);
  const erros = r.filter((x) => x.status === "rejected");
  console.log(`${nome}: ${r.length - erros.length} atendidos, ${erros.length} recusados`);
  if (erros.length) console.log("   ", erros[0].reason.message);
};

(async () => {
  await conta("cada um abre a sua conexão", Array.from({ length: 20 }, async () => {
    const c = new Client(banco);
    c.on("error", () => {});
    await c.connect();
    await c.query("SELECT pg_sleep(0.2)");
    await c.end();
  }));
  await new Promise((ok) => setTimeout(ok, 500));
  const pool = new Pool({ ...banco, max: 5 });          // cinco conexões, e quem chega espera a vez
  await conta("fila de cinco conexões", Array.from({ length: 20 }, () => pool.query("SELECT pg_sleep(0.2)")));
  await pool.end();
})();
```

```js esquecida.cjs
const { Client } = require("pg");
const banco = { host: process.env.BANCO_HOST, port: process.env.BANCO_PORTA, database: process.env.BANCO_NOME, user: "loja", password: "loja" };

(async () => {
  const a = new Client({ ...banco, application_name: "cobranca" }), b = new Client({ ...banco, application_name: "loja" });
  await a.connect(); await b.connect();
  await a.query("BEGIN");
  await a.query("UPDATE estoque SET quantidade = quantidade - 1 WHERE produto = 'cesta'");
  // aqui o programa foi chamar uma API de pagamento, e não voltou

  const espera = b.query("UPDATE estoque SET quantidade = quantidade - 1 WHERE produto = 'cesta'");
  await new Promise((ok) => setTimeout(ok, 1200));
  const v = new Client(banco);
  await v.connect();
  const r = await v.query(`SELECT application_name AS quem, state AS estado,
    coalesce(wait_event_type, '-') AS espera, extract(epoch FROM now() - state_change)::int AS segundos
    FROM pg_stat_activity WHERE usename = 'loja' AND pid <> pg_backend_pid() ORDER BY state DESC`);
  for (const l of r.rows) console.log(l.quem.padEnd(10), l.estado.padEnd(22), l.espera.padEnd(8), `${l.segundos} s`);
  await a.query("ROLLBACK"); await espera;
  await a.end(); await b.end(); await v.end();
})();
```

```text saída
cada um abre a sua conexão: 5 atendidos, 15 recusados
    too many connections for role "loja"
fila de cinco conexões: 20 atendidos, 0 recusados
```

Com a fila de cinco, os vinte foram atendidos. Ninguém foi recusado; alguns esperaram a vez. No servidor inteiro cheio, a mensagem muda para `remaining connection slots are reserved` ou `sorry, too many clients already`.

## Quem parou e foi passear

O programa `cobranca` começou uma transação, mexeu no estoque e foi chamar uma API lenta. Olhamos o banco enquanto isso:

```text a lista de sessões
cobranca   idle in transaction    Client   1 s
loja       active                 Lock     1 s
```

`idle in transaction` é o carro abandonado. Ele ocupa uma vaga e ainda **trava a linha**: a loja espera por ele. Encerre a sessão com `SELECT pg_terminate_backend(pid)` e, no código, **nunca** chame outro sistema no meio de uma transação. Um limite automático evita a repetição:

```sql no banco
ALTER DATABASE quitanda SET idle_in_transaction_session_timeout = '30s';
```

```ramos
Por que acabaram as conexões?
Muitas em idle -> pool grande demais, ou cópias demais
Muitas em idle in transaction -> código que segura a transação
Muitas active e lentas -> consulta sem índice; conserte a consulta
Lambda em alta -> cada ambiente abre a sua; use o RDS Proxy
Poucas, e mesmo assim cheio -> outro sistema divide o banco
```

O [RDS Proxy](/conceitos/rds-proxy) é o manobrista: recebe centenas de carros e usa poucas vagas.

## Os alarmes que faltavam

| Métrica | Avise quando |
|---|---|
| `FreeStorageSpace` do RDS | sobrar menos de 20% |
| `DatabaseConnections` | passar de 80% do máximo |
| Disco da instância | passar de 80%; exige o **agente do CloudWatch** |

A última pega muita gente: sem o agente, o EC2 **não mostra** quanto do disco está cheio.

> [!atencao] Subir o max_connections
>
> Parece o botão certo. Cada conexão do PostgreSQL é um processo com a sua memória. Com mil, o banco gasta memória com gente parada, começa a trocar com o disco e fica lento para todos. Aí as consultas demoram mais, e seguram mais conexões. Diminua o pool primeiro.
