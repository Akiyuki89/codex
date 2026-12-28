> [!definicao]
>
> Uma **porta** é um número que leva a conexão até o programa certo dentro da máquina. Um **protocolo** é o idioma combinado para a conversa: HTTP, SSH, DNS. O endereço IP acha a máquina, e a porta acha quem atende.

> [!analogia] Os guichês do cartório
>
> O cartório tem um só endereço e muitos **guichês**. Firma reconhecida é no 22, certidão é no 80. Atrás de cada guichê aberto há um funcionário que fala com quem chegar. Guichê fechado tem uma placa: “não atendemos”. E há corredores em que o segurança nem deixa você ver se existe guichê. Um guichê que ninguém sabe quem abriu é um problema, mesmo que esteja vazio.

```animacao
guiches-do-cartorio-cy
```

## As que aparecem todo dia

| Porta | Serviço | Cuidado de quem defende |
| --- | --- | --- |
| 22 TCP | SSH, administração de Linux | Só a partir da VPN ou de máquinas certas |
| 25, 587 TCP | E-mail | Só o servidor de e-mail deve sair pela 25 |
| 53 UDP e TCP | DNS | Só o servidor de DNS da casa sai para a internet |
| 80, 443 TCP | HTTP e HTTPS | A 443 também usa UDP, no HTTP/3 |
| 135, 139, 445 TCP | Compartilhamento do Windows | Nunca na internet |
| 389, 636 TCP | Diretório de usuários (LDAP) | Prefira a 636, com TLS |
| 1433, 3306, 5432, 6379, 27017 TCP | Bancos de dados | Só a aplicação alcança |
| 3389 TCP e UDP | Área de trabalho remota | Só por VPN, com dois fatores |

Até a 1023 ficam as portas **de sistema**. Da 49152 em diante ficam as **temporárias**, que o cliente usa para receber a resposta. O Linux, por padrão, começa as temporárias mais cedo, na 32768.

## O que está aberto aqui?

No servidor da escola:

```bash
sudo ss -tulpn
```

```text
Netid State  Local Address:Port Peer Address:Port
tcp   LISTEN    127.0.0.1:5432      0.0.0.0:*    users:(("python3",pid=2870,fd=3))
tcp   LISTEN      0.0.0.0:80        0.0.0.0:*    users:(("python3",pid=2867,fd=3))
```

As duas portas têm alcances bem diferentes. A **80** está em `0.0.0.0`: atende qualquer placa de rede. A **5432** está em `127.0.0.1`: só atende programas da própria máquina. Quem chega de fora nem consegue falar com ela.

Repare também no **programa**. A 5432 é a porta do PostgreSQL, mas quem ouve ali é um `python3` do nosso laboratório. O número é um costume. Só o processo diz quem é.

## Três respostas possíveis

Da secretaria, testamos portas com o `nc`:

```bash
nc -vz -w2 10.20.30.10 80
nc -vz -w2 10.20.30.10 8080
```

```text
Connection to 10.20.30.10 80 port [tcp/http] succeeded!
nc: connect to 10.20.30.10 port 8080 (tcp) failed: Connection refused
```

| Resposta | Nome | Significa |
| --- | --- | --- |
| `succeeded` | Aberta | Há um programa ouvindo |
| `refused` | Fechada | A máquina existe e disse que ninguém atende |
| `timed out` | Filtrada | Ninguém respondeu: em geral, um firewall descartou |

## A lista do que deveria estar aberto

Uma porta aberta não é defeito. O defeito é a porta que **ninguém pediu**. Guarde a lista de cada servidor e compare:

```bash
sudo ss -tulnH | awk '{print $1, $5}' | sort > hoje.txt
diff esperado.txt hoje.txt && echo "nada mudou"
```

Uma linha nova no `diff` tem duas explicações: uma mudança que esqueceram de anotar, ou um programa que não devia estar ali. As duas merecem uma conversa.

- [ ] Cada porta aberta tem um dono e um motivo escrito
- [ ] Banco de dados e painel de administração ouvem só na rede interna
- [ ] A conferência é feita de dentro (`ss`) e de fora, com autorização

> [!nao] Mudar o SSH para a porta 2222 e chamar de segurança
>
> O barulho no log diminui, porque os robôs mais simples só tentam a 22. Mas o serviço continua lá, com as mesmas fraquezas. O que protege é [chave no lugar de senha](/conceitos/ssh-seguro), dois fatores e limite de quem alcança.

> [!atencao] Testar portas de máquinas alheias exige permissão
>
> Verifique as **suas**, ou as que o dono autorizou por escrito. Uma varredura em rede de terceiros aparece no log deles como o começo de um ataque.
