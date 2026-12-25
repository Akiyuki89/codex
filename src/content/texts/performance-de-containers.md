Um container **não** é uma máquina virtual: não há emulação. Se ficou lento, a causa costuma ser uma destas:

| Sintoma | Suspeito | Confira |
| --- | --- | --- |
| Lento só sob carga, com CPU sobrando | Freio de CPU | `nr_throttled` em `cpu.stat` |
| Lento no Mac ou no Windows, rápido no Linux | Bind mount | Use volume ou Compose Watch |
| Banco lento | Dados na camada gravável | Coloque em um volume |
| Reinicia sozinho | Memória | `OOMKilled` |
| Primeira resposta demora | Partida pesada | Tempo até o `healthy` |
| Muitas conexões por segundo, lento | NAT e proxy | Teste com `--network host` para comparar |

## Diga ao programa o tamanho da caixa

- **Node:** `--max-old-space-size` em uns 75% do limite.
- **Java:** `-XX:MaxRAMPercentage=75`.
- **Go:** `GOMEMLIMIT`, um pouco abaixo do limite.
- **PostgreSQL:** `shared_buffers`, `max_connections` e `--shm-size`.

## Início rápido

Containers são trocados a toda hora, então a partida importa.

- **Imagem pequena:** baixa mais rápido em uma máquina nova.
- **Menos trabalho ao iniciar:** migration e aquecimento ficam fora.
- **Conexões sob demanda:** abra o que precisa quando precisa.

> [!nao] Otimizar no escuro
>
> "Coloquei mais CPU e melhorou" não explica nada. Mude **uma** coisa, meça de novo e anote.
