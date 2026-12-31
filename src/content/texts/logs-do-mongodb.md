> [!definicao]
>
> O **log** do `mongod` é o diário do servidor. Desde a versão 4.4, cada linha é um **JSON**, feito para ser lido por programas, e também por você, com ajuda.

> [!analogia] Diário de bordo do navio
>
> Hora, quem escreveu, o que houve. "03h12, máquina, pressão caiu." Ninguém lê o diário inteiro. Quem investiga procura **a hora** do problema e lê o que veio **logo antes**.

```animacao
diario-do-navio-mongodb
```

## Uma linha, por dentro

| Campo | O que é | Exemplo |
| --- | --- | --- |
| `t` | Quando | `2026-12-31T03:12:07` |
| `s` | Gravidade | `F` fatal, `E` erro, `W` aviso, `I` informação |
| `c` | Área | `NETWORK`, `REPL`, `STORAGE`, `ACCESS`, `COMMAND` |
| `id` | Número fixo da mensagem | `51803` é consulta lenta |
| `msg` | O recado | `Slow query` |
| `attr` | Os detalhes | Muda conforme a mensagem |

Procure pelo **`id`**: o texto pode mudar de uma versão para outra. O número, não.

## Perguntar ao log

```bash resumo.sh
arquivo=$1
echo "por área:"
jq -r '.c' "$arquivo" | sort | uniq -c | sort -rn | head -4
echo "avisos e erros:"
jq -r 'select(.s == "W" or .s == "E" or .s == "F") | "\(.s) \(.c) \(.msg)"' "$arquivo" | cut -c1-70 | sort | uniq -c | sort -rn | head -4
echo "vida do servidor:"
jq -r 'select(.msg | test("^(MongoDB starting|Waiting for connections|mongod startup complete|Received signal|Now exiting|mongod shutdown complete)")) | "\(.t["$date"][11:19]) \(.msg)"' "$arquivo"
```

```bash
bash resumo.sh mongod.log
```

```text saída
por área:
     45 NETWORK
     42 WTRECOV
     36 STORAGE
     33 CONTROL
avisos e erros:
      2 W CONTROL For customers running the current memory allocator, we sugge
      1 W NETWORK Overriding max connections to honor `capMemoryConsumptionFor
      1 W CONTROL We suggest setting the contents of sysfsFile to 0.
      1 W CONTROL We suggest setting swappiness to 0 or 1, as swapping can cau
vida do servidor:
08:58:47 MongoDB starting
08:58:47 Waiting for connections
08:58:47 mongod startup complete
08:58:48 Received signal
08:58:48 Now exiting
08:58:48 mongod shutdown complete
```

## O que procurar

| Suspeita | Filtro |
| --- | --- |
| Quem reiniciou, e quando? | `.id == 4615611` (subindo) |
| Troca de primário | `.c == "ELECTION" or .c == "REPL"` |
| Consultas lentas | `.id == 51803` |
| Entradas que falharam | `.c == "ACCESS"` |
| Um intervalo | `.t["$date"] > "2026-12-31T03:10" and .t["$date"] < "2026-12-31T03:15"` |

## Não deixar crescer

```yaml mongod.conf
systemLog:
  destination: file
  path: /var/log/mongodb/mongod.log
  logAppend: true
  logRotate: reopen
```

Com `reopen`, o **logrotate** do Linux troca o arquivo de nome, comprime os antigos e avisa o MongoDB com o sinal `SIGUSR1`. No Docker, limite no próprio contêiner: `--log-opt max-size=50m --log-opt max-file=5`.

```ramos
Quero mais detalhes?
Só de uma área, por um tempo -> db.setLogLevel(1, "query"), e depois -1
Tudo no nível 5 -> Só no laboratório. O arquivo cresce sem parar
Quero menos conversa -> systemLog.quiet esconde demais. Filtre na leitura
```

> [!nao] Dados dentro do log
>
> As consultas lentas trazem os **valores**: o e-mail, o CPF buscado. Quem lê o log lê os dados. A opção `security.redactClientLogData`, que os esconde, é do Enterprise. No Community, restrinja quem acessa.

> [!atencao] Mande para um lugar só
>
> Três membros, três logs. No dia do problema, você quer os três na mesma tela, ordenados pela hora. O [Loki](/conceitos/grafana-loki) faz isso.
