Esqueça o `ifconfig` e o `netstat`. O pacote atual é o **iproute2**, com os comandos `ip` e `ss`.

## Endereços e rotas

```bash
ip -br a                # interfaces e IPs, em uma linha cada
ip route                # tabela de rotas; "default via" é o gateway
ip route get 1.1.1.1    # por onde este destino sairia
ip -s link              # estado, erros e pacotes descartados
```

## Quem está usando a porta?

```bash
sudo ss -tulpn
```

- **`t` e `u`:** TCP e UDP.
- **`l`:** só as portas que estão **ouvindo**.
- **`p`:** o processo dono. Precisa de sudo para ver os dos outros.
- **`n`:** números, sem resolver nomes. Fica mais rápido.

```text Resultado resumido
State   Local Address:Port   Process
LISTEN  127.0.0.1:3000       users:(("node",pid=686,fd=21))
LISTEN  0.0.0.0:22           users:(("sshd",pid=928,fd=3))
```

A segunda coluna responde quase tudo: aqui, o Node só aceita conexões da própria máquina, e o SSH aceita de fora.

```bash
sudo ss -tlnp 'sport = :3000'   # só a porta 3000
ss -s                           # resumo: quantas conexões há
```

## O destino responde?

```bash
ping -c 4 google.com        # alcance e latência
mtr google.com              # cada salto do caminho, ao vivo
traceroute google.com       # cada salto, uma vez
nc -zv api.exemplo.com 443  # a porta TCP aceita conexão?
```

> [!atencao] Ping sem resposta não quer dizer fora do ar
>
> Muitos servidores e firewalls bloqueiam o ICMP, usado pelo `ping`. Teste também a porta que interessa. E o contrário vale: o ping responde, mas a aplicação pode estar parada.

## O que cada erro conta

- **`Connection refused`:** a máquina respondeu, mas ninguém escuta na porta.
- **`Connection timed out`:** ninguém respondeu. Costuma ser firewall ou rota.
- **`Network is unreachable`:** sua máquina não tem rota para o destino.
- **`No route to host`:** o último trecho falhou ou um firewall recusou o acesso.
- **`Could not resolve host`:** o problema é no DNS, antes da conexão.

> [!sim] Recusado é uma boa notícia
>
> Significa que a rede funciona até a máquina. Procure o problema no serviço, e não no caminho.
