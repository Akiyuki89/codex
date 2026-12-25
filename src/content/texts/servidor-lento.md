O objetivo é um só: descobrir **qual recurso tem fila**. Reiniciar vem depois, se vier.

## A primeira passada

```bash
uptime            # carga, comparada com o nproc
free -h           # available baixo?
df -h; df -i      # disco ou inodes cheios?
vmstat 1 5        # r, b, si, so e wa
top               # quem está no topo?
```

## Do sintoma ao próximo passo

| O que você vê | O que provavelmente é | Próximo passo |
| --- | --- | --- |
| Load alto e `%usr` alto | Aplicação usando CPU | `pidstat 1` e um profiler |
| Load alto e CPU baixa | Espera por disco | `iostat -xz 1` e `iotop` |
| `si` e `so` altos | Falta de memória | Quem cresceu? `ps aux --sort=-rss` |
| `%steal` alto | Host disputado ou sem créditos | Trocar o tipo ou o tamanho da máquina |
| Tudo baixo, e lento | Espera por algo **de fora** | Banco, API externa, trava, pool |

> [!atencao] O último caso é o mais comum em APIs
>
> Servidor tranquilo e resposta lenta indicam que a aplicação está **esperando**: uma consulta sem índice, um serviço externo ou um pool de conexões esgotado. Olhe os traces e as consultas lentas do banco.

## Confirme com o tempo de resposta

```bash
curl -s -o /dev/null -w '%{time_starttransfer}\n' http://127.0.0.1:3000/health
curl -s -o /dev/null -w '%{time_starttransfer}\n' http://127.0.0.1:3000/pedidos
```

Se o `/health` responde rápido e o `/pedidos` demora, a máquina está bem. O problema está no que aquela rota faz.

## Mitigar

- **Um processo descontrolado:** diminua a prioridade com `renice` ou encerre com SIGTERM.
- **Uma tarefa pesada na hora errada:** pause o backup ou o relatório.
- **Tráfego acima do normal:** acrescente máquinas ou limite a taxa.
- **Veio com o deploy:** volte à versão anterior.

> [!nao] Trocar por uma máquina maior sem saber o motivo
>
> Uma consulta sem índice em uma máquina de 64 núcleos continua sem índice. Só fica mais cara.
