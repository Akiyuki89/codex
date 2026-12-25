> [!analogia]
>
> É a rede da sua casa. A **bridge** é o roteador, e cada container é um aparelho com o próprio IP. Todos saem para a internet, mas ninguém de fora entra sem você abrir uma porta.

```ramos
Bridge "loja" (172.20.0.1)
web: 172.20.0.2
api: 172.20.0.3
db: 172.20.0.4
```

## As peças

- **Network namespace:** a rede separada de cada container.
- **veth:** um cabo virtual com duas pontas, uma no container e outra na bridge.
- **Bridge:** o switch que liga os cabos.
- **Regras de firewall:** fazem o NAT e abrem as portas. São de `iptables` ou `nftables`.

## Os três caminhos

```fluxo
Container para container: direto pela bridge, pelo nome
Container para a internet: sai com o IP da máquina
Internet para o container: só por uma porta publicada
```

## Crie a sua rede

```bash
docker network create loja
docker run -d --name api --network loja minha-api
docker run --rm --network loja alpine wget -qO- http://api:3000/health
```

| | Bridge padrão | Bridge criada por você |
| --- | --- | --- |
| **Nome funciona como endereço** | Não | **Sim** |
| **Isola projetos** | Não, todos caem nela | Sim |
| **Entra e sai com o container no ar** | Não | Sim |

> [!sim] Sempre crie uma rede
>
> A padrão, chamada `bridge`, existe por compatibilidade. O Compose já cria uma por projeto.

> [!nao] Usar o IP do container
>
> Ele muda quando o container é recriado. Use o **nome**.
