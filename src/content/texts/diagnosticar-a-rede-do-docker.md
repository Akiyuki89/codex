```fluxo
O nome resolve?
Os dois estão na mesma rede?
Alguém escuta nessa porta?
Escuta em 0.0.0.0 ou só em 127.0.0.1?
O TLS e o HTTP respondem?
```

## O erro já diz muito

| Mensagem | Quer dizer | Olhe |
| --- | --- | --- |
| `bad address`, `ENOTFOUND` | O nome não existe nesta rede | Rede e nome do serviço |
| `connection refused` | Chegou, e ninguém escuta | Porta, `127.0.0.1`, aplicação caída |
| `timeout` | O pacote sumiu | Firewall, rede `internal`, IP errado |
| `502` no proxy | O proxy não alcança a API | Nome, porta interna, API reiniciando |
| Funciona no `exec`, falha no navegador | Falta publicar | `-p` e o endereço em que ela escuta |

## As ferramentas

Sua imagem não tem `curl`, e não precisa ter. Entre na mesma rede com outra:

```bash
# na mesma rede, como um vizinho
docker run --rm -it --network loja nicolaka/netshoot

# dentro da rede do próprio container, como se fosse ele
docker run --rm -it --network container:api nicolaka/netshoot
```

```bash
nslookup db           # o nome resolve?
nc -zv db 5432        # a porta aceita conexão?
ss -tlnp              # quem escuta, e em qual endereço?
curl -v http://api:3000/health
tcpdump -i any port 5432
```

> [!dominio]
>
> Teste **de onde o erro acontece**. Funcionar no seu notebook não diz nada sobre o que a API enxerga.

> [!atencao] Reiniciar tudo não é diagnóstico
>
> Se voltou, você não sabe por quê, e vai acontecer de novo. Copie os logs e o `inspect` antes.
