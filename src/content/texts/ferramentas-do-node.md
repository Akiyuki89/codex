> [!analogia]
>
> O `kubectl` é falar com a recepção. Às vezes, é preciso **descer até a casa de máquinas**.

## Containers sem docker

```bash
crictl ps -a                    # todos, inclusive os que caíram
crictl logs CONTAINER_ID
crictl inspect CONTAINER_ID | jq '.info.pid'
crictl images
crictl rmi --prune              # imagens que ninguém usa
```

## Kubelet e runtime

```bash
journalctl -u kubelet -p warning --since "30 min ago" --no-pager
journalctl -u containerd --since "30 min ago" --no-pager
```

## Olhar a rede do pod

```bash
PID=$(crictl inspect --output go-template --template '{{.info.pid}}' CONTAINER_ID)
nsenter -t "$PID" -n ss -tlnp
nsenter -t "$PID" -n tcpdump -i any -nn port 3000 -c 20
```

| No `tcpdump` | Quer dizer |
| --- | --- |
| SYN sai, e nada volta | Bloqueado no caminho |
| SYN sai, volta RST | Chegou, e ninguém escuta |
| Abre, e trava com dados | MTU, ou aplicação lenta |

> [!atencao] `conntrack` cheio
>
> `nf_conntrack: table full, dropping packet` no `dmesg` explica conexões que falham ao acaso, só com muito tráfego.

> [!dominio]
>
> Se você desce até a máquina **toda semana**, o problema não é falta de ferramenta: é falta de métrica e de log.
