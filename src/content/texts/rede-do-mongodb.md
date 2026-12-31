> [!definicao]
>
> **Fechar a rede** é garantir que só as máquinas certas **cheguem** à porta do banco. Quem não chega não tenta adivinhar a senha.

> [!analogia] Cofre no meio da rua
>
> Um cofre com senha ótima, no meio da calçada, vai ser forçado todo dia. O mesmo cofre, **dentro da agência**, atrás de duas portas, quase ninguém vê. A senha é igual. O que mudou foi **onde ele está**.

```animacao
cofre-na-calcada-mongodb
```

## Em que endereço ele escuta

```yaml mongod.conf
net:
  port: 27017
  bindIp: 127.0.0.1,10.0.1.5
```

O padrão é só `127.0.0.1`: a própria máquina. Acrescente o endereço da **rede interna**. O `0.0.0.0` quer dizer "todos", inclusive o da internet, se houver um.

## A armadilha do Docker

```bash
docker run -d --name aberto  -p 27200:27017 mongo:8
docker run -d --name fechado -p 127.0.0.1:27201:27017 mongo:8
docker port aberto; docker port fechado
```

```text saída
aberto: 27017/tcp -> 0.0.0.0:27200
fechado: 27017/tcp -> 127.0.0.1:27201
```

O primeiro escuta em **todos** os endereços da máquina. E o Docker cria as próprias regras, **passando por cima** do `ufw`: você olha o firewall, vê tudo fechado, e a porta está aberta.

O melhor é não publicar porta nenhuma. A aplicação, no mesmo Compose, chega pelo nome do serviço.

## As camadas

| Camada | O que faz |
| --- | --- |
| Rede privada | O banco não tem endereço na internet |
| Grupo de segurança ou firewall | Só o servidor da aplicação chega à 27017 |
| `bindIp` | O banco não escuta em outros endereços |
| Senha | Quem chegou precisa se identificar |
| [TLS](/conceitos/tls-no-mongodb) | Ninguém no caminho lê a conversa |

## No Atlas

- **Lista de acesso**: os endereços que podem entrar. Evite `0.0.0.0/0`.
- **Peering** ou **Private Endpoint**: a sua nuvem e o Atlas ligados por dentro, sem passar pela internet. Só em clusters dedicados.

```ramos
Preciso acessar de casa
Uma vez -> Libere o seu IP por algumas horas. O Atlas aceita prazo
Todo dia -> VPN, ou um túnel SSH pela máquina da aplicação
Abrir a porta para todos "só hoje" -> Não. É assim que começa
```

O túnel, sem abrir nada:

```bash trecho
ssh -L 27017:localhost:27017 voce@servidor
mongosh mongodb://localhost:27017
```

> [!nao] Mudar a porta e achar que resolveu
>
> Trocar a 27017 por outra só esconde de quem está com preguiça. Programas de varredura testam todas.

> [!atencao] Confira de fora
>
> De uma rede qualquer, como a do celular, tente conectar no **seu** servidor. O certo é não ter resposta nenhuma. Uma resposta pedindo senha já é informação demais.
