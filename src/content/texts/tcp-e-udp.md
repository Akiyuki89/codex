> [!definicao]
>
> **TCP** e **UDP** são as duas formas mais comuns de levar dados até um programa. O **TCP** abre uma conexão, numera cada pedaço e confirma o que chegou. O **UDP** envia o pedaço e pronto.

> [!analogia] O telefonema e o carro da pamonha
>
> No **telefonema**, você diz “alô”, a outra pessoa responde, e só então a conversa começa. Se a ligação falha, você repete. O **carro da pamonha** passa com o alto-falante. Quem ouviu, ouviu. Ele não espera ninguém confirmar, e por isso atende a rua inteira. Os dois são úteis. Só não use o carro da pamonha para ditar o número da conta.

```animacao
telefonema-e-pamonha-cy
```

## O “alô” do TCP

A conexão começa com três pacotes. Esta é a secretaria abrindo uma conversa com o servidor:

```text
10.20.10.15 → 10.20.30.10  38524 → 80  [SYN]        alô?
10.20.30.10 → 10.20.10.15  80 → 38524  [SYN, ACK]   alô, estou ouvindo
10.20.10.15 → 10.20.30.10  38524 → 80  [ACK]        ótimo, vamos lá
```

O nome disso é ***three-way handshake***, o aperto de mão em três passos. A [conversa completa](/conceitos/ler-uma-conversa-tcp) tem um artigo próprio.

O UDP não tem “alô”. Mandamos um texto para uma porta em que ninguém ouvia, e quem avisou foi outro protocolo, o **ICMP**:

```text
IP 10.20.10.15.52145 > 10.20.10.40.5000: UDP, length 3
IP 10.20.10.40 > 10.20.10.15: ICMP 10.20.10.40 udp port 5000 unreachable
```

| | TCP | UDP |
| --- | --- | --- |
| Antes de falar | Combina em três passos | Nada |
| Se perder um pedaço | Reenvia | O programa que se vire |
| Ordem | Garante | Não garante |
| Usado em | Sites, SSH, bancos, e-mail | DNS, voz, vídeo, jogos, HTTP/3 |

## A falha do TCP: atender quem desliga

**Modelo mental.** Ao receber um `SYN`, o servidor reserva um lugar e espera o terceiro passo. Imagine centenas de telefones tocando, e do outro lado ninguém fala. As linhas ficam ocupadas, e quem quer comprar não consegue ligar. É o ***SYN flood***.

**Como aparece.** Muitas conexões paradas no meio do “alô”, e contadores subindo:

```bash
ss -Htan state syn-recv | wc -l
nstat -az TcpExtListenOverflows TcpExtListenDrops TcpExtSyncookiesSent
```

```text servidor da escola, depois dos testes
0
TcpExtSyncookiesSent            0                  0.0
TcpExtListenOverflows           3                  0.0
TcpExtListenDrops               3                  0.0
```

Nenhuma conversa parada no meio, e três recusas. Foram os nossos próprios testes: por um instante, chegaram mais pedidos do que cabia na fila de um programa. Três não é nada. Um número que **cresce sem parar** quer dizer que o servidor está recusando gente. Pode ser ataque, e pode ser a sua campanha que deu certo. Olhe de onde vêm.

**Como proteger.** O Linux usa ***SYN cookies***: quando a fila enche, ele para de reservar lugar e põe a informação na própria resposta. No Ubuntu já vem ligado:

```text cat /proc/sys/net/ipv4/tcp_syncookies
1
```

Para volume grande, a defesa precisa estar **antes** da sua rede: no provedor, na CDN ou em um serviço contra negação de serviço.

## A falha do UDP: acreditar no remetente

**Modelo mental.** Como não há “alô”, o servidor responde para o endereço escrito no pacote, sem saber se é verdadeiro. É como pedir vinte pizzas em nome do vizinho. Quem sofre é o vizinho, e a pizzaria foi usada. Quando a resposta é bem maior que a pergunta, o efeito se multiplica. Chama-se **reflexão com amplificação**.

**Como aparece.** Muita saída UDP de um servidor seu, para um destino só, sem que ele tenha pedido nada.

**Como não ser a pizzaria:**

- [ ] O servidor de DNS responde a perguntas só da sua rede
- [ ] Memcached, NTP antigo, SNMP e afins não ficam abertos na internet
- [ ] A borda da rede descarta pacotes que saem com endereço que não é seu ([BCP 38](https://www.rfc-editor.org/rfc/rfc2827))
- [ ] Há limite de respostas por segundo nos serviços UDP públicos

> [!nao] Bloquear todo o UDP “por segurança”
>
> Você quebra o DNS, chamadas de vídeo e o HTTP/3. Libere o que é usado, para os destinos certos, e registre o resto.

> [!atencao] “Recusado” e “sem resposta” são pistas diferentes
>
> `Connection refused` quer dizer que a máquina respondeu “não”. `Timed out` quer dizer silêncio. O silêncio quase sempre é um firewall ou um caminho quebrado, e não o programa.
