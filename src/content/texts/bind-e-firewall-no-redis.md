> [!definicao]
>
> O Redis foi feito para viver **em rede de confiança**. Deixar a porta 6379 aberta para a internet é o erro mais comum e mais caro: há robôs procurando essa porta **o dia inteiro**. A defesa começa por **não ser alcançado**.

> [!analogia] O balcão virado para a rua
>
> O balcão do Beto fica **dentro** da pizzaria. Um dia, na reforma, alguém abriu uma **janela dele para a rua**. Qualquer pessoa que passa alcança o quadro e o giz. **`bind`** é escolher para que lado o balcão tem janela. **Firewall** é a grade na janela. A **senha** é a última coisa, e não a primeira.

```animacao
janela-para-a-rua-redis
```

## Os três anéis

**De fora para dentro**

```fluxo
Firewall | Quem consegue bater na porta
bind | Em que parede existe porta
Senha e ACL | O que fazer com quem entrou
```

## bind

```ini
bind 127.0.0.1 -::1
```

É o valor de fábrica: só a **própria máquina** conversa com o Redis.

| Valor | Escuta em |
| --- | --- |
| `127.0.0.1` | Só nesta máquina |
| `127.0.0.1 10.0.0.5` | Nesta máquina e na rede interna |
| `0.0.0.0` ou `*` | Em **todos** os endereços, inclusive o público |

O `-` antes de `::1` quer dizer "se este endereço não existir, não reclame". Note que `bind` fala dos endereços **da sua máquina**, e não de quem pode chegar. "Quem pode chegar" é assunto do firewall.

Se o site e o Redis estão na **mesma máquina**, deixe como está. Problema resolvido.

## O modo protegido

Se alguém abre todos os endereços **e** não põe senha, o Redis desconfia. Aqui, batemos em um servidor assim pelo endereço de rede dele, e não pelo `127.0.0.1`:

```bash
redis-server --port 6380 --bind 0.0.0.0 --protected-mode yes --daemonize yes
redis-cli -h $(hostname -i) -p 6380 PING | cut -d. -f1-2
```

```text saída
DENIED Redis is running in protected mode because protected mode is enabled and no password is 
set for the default user. In this mode connections are only accepted from the loopback 
interface
```

"Só aceito conexões daqui de dentro." A mensagem inteira sugere quatro saídas. A boa é **pôr senha**, e não desligar a proteção.

### A surpresa do Docker

Na imagem oficial `redis`, o modo protegido vem **desligado**. Dentro de um contêiner dela, um servidor sem nenhuma opção responde:

```bash
redis-cli CONFIG GET protected-mode
```

```text saída
protected-mode
no
```

Faz sentido: dentro do contêiner, **toda** visita vem de fora. Mas significa que essa rede de segurança não existe ali. A proteção passa a ser **como você publica a porta**.

## Docker: a porta publicada

| Escrita | Quem alcança |
| --- | --- |
| Sem `ports` | Só os contêineres da mesma rede. **O melhor** |
| `"127.0.0.1:6379:6379"` | Também a própria máquina |
| `"6379:6379"` | **O mundo**, se a máquina tem endereço público |

No Linux, o Docker escreve as próprias regras de rede, e uma porta publicada costuma **passar por cima** de um firewall como o `ufw`. Você vê "bloqueado" na lista, e ela está aberta. Por isso, resolva na publicação:

```yaml
services:
  redis:
    image: redis:8-alpine
    # sem "ports": o site alcança pelo nome "redis"
```

## Firewall

Quando o Redis mora em outra máquina, libere a porta **só para quem precisa**:

```bash
sudo ufw default deny incoming
sudo ufw allow OpenSSH
sudo ufw allow from 10.0.0.8 to any port 6379 proto tcp
sudo ufw enable
```

Não rodamos isso no laboratório. Em nuvens, o mesmo papel é do **grupo de segurança** ou do firewall do provedor.

## Conferir de fora

A prova é feita **de outra rede**, por exemplo do celular sem o wi-fi, contra um servidor **seu**:

```bash
nc -zv -w 3 seu-servidor.exemplo 6379
```

O resultado desejado é falha por tempo esgotado. Repita depois de cada mudança de infraestrutura.

Precisa acessar de casa para dar manutenção? Use um túnel, sem abrir nada: `ssh -L 6379:localhost:6379 usuario@servidor`.

> [!atencao] O que fazer se já ficou aberto
>
> Considere que tudo foi lido. Feche a porta, troque as senhas **guardadas lá dentro** (sessões, tokens), procure chaves estranhas e tarefas desconhecidas na máquina e, na dúvida, monte um servidor novo a partir de uma cópia boa. Avise quem cuida dos dados pessoais.
