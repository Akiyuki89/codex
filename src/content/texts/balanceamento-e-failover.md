Um **balanceador** recebe as requisições e as reparte entre os servidores saudáveis. Quem falha no teste sai da lista sozinho.

```animacao
balanceador-com-healthcheck
```

## HAProxy

```text /etc/haproxy/haproxy.cfg
defaults
    mode http
    timeout connect 5s
    timeout client  30s
    timeout server  30s

frontend entrada
    bind *:80
    default_backend api

backend api
    balance leastconn
    option httpchk GET /health
    http-check expect status 200
    server web1 10.0.1.11:3000 check inter 2s fall 3 rise 2
    server web2 10.0.1.12:3000 check inter 2s fall 3 rise 2
```

- **`balance`:** `roundrobin` alterna. `leastconn` manda para quem tem menos conexões.
- **`httpchk`:** o endereço do teste de saúde.
- **`fall 3`:** três falhas seguidas tiram o servidor.
- **`rise 2`:** dois sucessos o trazem de volta.

```bash
sudo haproxy -c -f /etc/haproxy/haproxy.cfg   # valida
sudo systemctl reload haproxy
```

## E se o balanceador cair?

Ele virou o ponto único de falha. A saída clássica são dois balanceadores e um **IP virtual**, que pertence a um de cada vez. O **Keepalived** cuida disso com o protocolo VRRP.

```text /etc/keepalived/keepalived.conf
vrrp_instance VI_1 {
    state BACKUP
    interface eth0
    virtual_router_id 51
    priority 150
    advert_int 1
    virtual_ipaddress {
        10.0.1.100/24
    }
}
```

```fluxo
LB1 tem o IP 10.0.1.100 e avisa que está vivo a cada segundo
LB1 cai: os avisos param
LB2 espera cerca de 3 segundos
LB2 assume o IP 10.0.1.100
Clientes continuam no mesmo endereço
```

O segundo balanceador usa o mesmo arquivo com `priority 100`.

> [!atencao] Na nuvem é diferente
>
> A maioria dos provedores não aceita que uma máquina assuma um IP dessa forma. Use o balanceador do próprio provedor, que já é redundante.

## Um bom healthcheck

- **Rápido:** responde em milissegundos.
- **Honesto:** falha quando a instância não consegue atender.
- **Local:** não derruba todas por causa de uma dependência compartilhada.

> [!nao] Healthcheck que testa o banco em todas as instâncias
>
> O banco engasga por dez segundos, todas falham juntas e o balanceador fica sem ninguém. Uma lentidão virou queda total.
