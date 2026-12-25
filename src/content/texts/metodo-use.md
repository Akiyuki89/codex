Sem um método, investigar performance vira tentativa e erro. O **USE** faz as mesmas três perguntas para cada recurso.

- **Utilização:** quanto do recurso está ocupado?
- **Saturação:** existe fila esperando por ele?
- **Erros:** quais falhas ocorrem?

A **saturação** é a que mais importa. Um recurso a 90% sem fila atende bem. Com fila, todo mundo espera.

## As perguntas para cada recurso

| Recurso | Utilização | Saturação | Erros |
| --- | --- | --- | --- |
| **CPU** | `mpstat -P ALL 1` | `vmstat 1`, coluna `r` | Raros |
| **Memória** | `free -h` | `vmstat 1`, colunas `si` e `so` | OOM em `journalctl -k` |
| **Disco** | `iostat -xz 1` | `aqu-sz` e `await` | `journalctl -k` |
| **Espaço** | `df -h` e `df -i` | — | *No space left* |
| **Rede** | `sar -n DEV 1` | `ss -s` e filas do `ss` | `ip -s link` |

`mpstat`, `iostat`, `pidstat` e `sar` vêm no pacote `sysstat`.

## O primeiro minuto

Rode nesta ordem e anote o que chamar a atenção:

```bash
uptime                       # a carga está subindo ou descendo?
journalctl -k -n 20          # o kernel reclamou de algo?
vmstat 1 5                   # fila de CPU, swap e espera de disco
mpstat -P ALL 1 3            # algum núcleo a 100%?
pidstat 1 3                  # qual processo?
iostat -xz 1 3               # disco lento?
free -h                      # memória disponível
sar -n DEV 1 3               # tráfego por interface
```

> [!atencao] Ignore a primeira linha
>
> A primeira saída do `vmstat` e do `iostat` é a média **desde o boot**. O presente começa na segunda.

## PSI — a medida direta da espera

O kernel conta quanto tempo as tarefas ficaram **paradas** por falta de cada recurso. É o PSI (*Pressure Stall Information*).

```bash
cat /proc/pressure/memory
```

```text Resultado
some avg10=12.50 avg60=4.10 avg300=0.90 total=8123456
full avg10=3.20 avg60=1.05 avg300=0.22 total=2123456
```

- **`some`:** parte do tempo em que **ao menos uma** tarefa esperou.
- **`full`:** parte do tempo em que **todas** esperaram juntas.
- **`avg10`:** a média dos últimos 10 segundos, em porcentagem.

Existe também para `cpu` e `io`, e para cada cgroup.

## Do sintoma à causa

```fluxo
Sintoma: a API está lenta
Métrica: qual recurso tem fila?
Hipótese: o disco está saturado pelo backup
Teste: pausar o backup e medir de novo
Correção: mudar o horário e limitar o disco
Validação: a latência voltou ao normal
```

> [!nao] Mudar três coisas de uma vez
>
> Se melhorar, você não sabe qual resolveu. Se piorar, também não. Mude uma, meça e só então siga.
