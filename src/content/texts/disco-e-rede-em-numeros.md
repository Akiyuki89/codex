A CPU está livre, há memória, e tudo continua lento. O próximo suspeito é a espera por disco ou rede.

## Disco

```bash
iostat -xz 1
```

```text Colunas principais
Device    r/s   rkB/s  r_await   w/s   wkB/s  w_await  aqu-sz  %util
nvme0n1  12.0   480.0     0.40  850.0  34000    18.70   15.90   99.2
```

- **`r/s` e `w/s`:** leituras e escritas por segundo (IOPS).
- **`rkB/s`:** a vazão. Existe também `wkB/s`.
- **`await`:** tempo de cada operação, em milissegundos, **contando a fila**.
- **`aqu-sz`:** o tamanho médio da fila.

No exemplo, cada escrita leva 18,7 ms e há 16 na fila. Em um NVMe, o normal é ficar abaixo de 1 ms.

> [!atencao] O %util engana em SSD
>
> Ele mede por quanto tempo houve **alguma** operação em andamento. Um NVMe atende dezenas ao mesmo tempo, então pode mostrar 100% e ter folga. Julgue pelo `await` e pela fila.

### Quem está martelando o disco sem piedade?

```bash
sudo iotop -oa     # só quem está usando, com o total acumulado
pidstat -d 1       # leitura e escrita por processo
```

### Limite da nuvem

Se a escrita para sempre no mesmo número redondo, como 3.000 IOPS, você bateu no limite do **volume**. Trocar o código não aumenta esse teto.

---

## Rede

```bash
sar -n DEV 1        # tráfego por interface
ip -s link          # erros e pacotes descartados
ss -s               # conexões por estado
nstat -az | grep -i retrans   # retransmissões de TCP
```

- **Retransmissão:** pacote perdido e enviado de novo. Se cresce rápido, a rede está ruim ou congestionada.
- **Descartes (`dropped`):** a máquina não dá conta de processar, ou uma fila encheu.
- **Fila do `ss`:** em uma porta `LISTEN`, `Recv-Q` perto de `Send-Q` indica que a aplicação não aceita conexões na velocidade em que elas chegam.

> [!sim] TIME_WAIT não é vazamento
>
> Conexões encerradas ficam 60 segundos nesse estado. Milhares podem ser normais. Vira problema se o seu serviço abre uma conexão nova para cada requisição: aí faltam portas, e a solução é reaproveitar conexões.

Já **CLOSE_WAIT** acumulando é defeito da aplicação: o outro lado fechou, e o seu código não.
