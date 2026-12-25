Estes são os conceitos que aparecem em qualquer diagnóstico de rede.

## Endereço e caminho

- **IP:** o endereço da máquina na rede. O IPv4 é `192.168.1.10` e está quase esgotado. O IPv6 é `2001:db8::10` e foi feito para durar.
- **Interface:** a conexão, física ou virtual. `eth0` e `enp3s0` são placas, `lo` é a própria máquina e `docker0` é criada pelo Docker.
- **Rota:** a regra que diz por qual interface sai cada destino.
- **Gateway:** a porta de saída, em geral o roteador. Recebe tudo o que não é da rede local.

```fluxo
Seu programa: quer falar com 1.1.1.1
Tabela de rotas: não é da rede local
Gateway 192.168.1.1: recebe o pacote
Internet: leva até o destino
```

## Rede local e CIDR

O `/24` em `192.168.1.10/24` diz quantos bits identificam a **rede**. Os outros identificam a máquina.

- **`/24`:** 256 endereços, 254 deles para máquinas.
- **`/16`:** 65.536 endereços.
- **`/32`:** um único endereço.

Estas faixas são **privadas** e não circulam na internet: `10.0.0.0/8`, `172.16.0.0/12` e `192.168.0.0/16`.

## Portas e sockets

> [!analogia]
>
> Se o IP é o endereço do prédio, a **porta** é o número do apartamento.

As portas vão de 1 a 65535. Por padrão, abrir uma porta abaixo de 1024 exige root ou uma permissão específica. Por isso aplicações costumam usar a 3000 ou a 8080, com um proxy na frente.

Um **socket** é a ponta da conexão: IP, porta e protocolo. Para o programa, ele se comporta como um arquivo aberto.

> [!atencao] 127.0.0.1 ou 0.0.0.0?
>
> Um serviço que escuta em `127.0.0.1` só aceita conexões da própria máquina. Em `0.0.0.0`, aceita por todas as interfaces IPv4. É a causa mais comum de "funciona no servidor, mas não de fora".

## TCP e UDP

### TCP

Abre uma conexão, garante a ordem e reenvia o que se perdeu. Usado em SSH, bancos de dados e HTTP/1.1 e HTTP/2.

### UDP

Só envia, sem confirmar a entrega. Usado em DNS, chamadas de vídeo e jogos. O HTTP/3 roda sobre ele e faz o próprio controle de entrega.

---

## NAT

O **NAT** troca endereços no meio do caminho. Ele aparece em dois sentidos:

- **Saída:** várias máquinas usam um só IP público. É assim que contêineres Docker acessam a internet pelo IP do host.
- **Entrada:** uma porta do IP público é encaminhada para uma máquina interna. É o `-p 8080:80` do Docker.
