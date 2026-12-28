> [!definicao]
>
> Uma **conversa TCP** tem começo, meio e fim, e cada pacote leva **sinais**, as ***flags***, que dizem o que ele está fazendo. Quem sabe ler esses sinais descobre em segundos se o problema é o programa, a porta ou a rede.

> [!analogia] O álbum enviado página por página
>
> Você envia um álbum de fotos por correio, uma **página numerada** por envelope. Do outro lado, sua avó responde com um cartão: “recebi até a 7, mande a **8**”. Se o cartão não volta, você manda de novo. No fim, você escreve “acabou”, e ela responde “acabou para mim também”. Se o endereço não existe, volta um carimbo: “**desconhecido**”. E, se não volta nada, o envelope se perdeu ou alguém o jogou fora.

```animacao
album-por-pagina-cy
```

## Uma visita inteira em dez pacotes

A secretaria pede uma página ao servidor. Isto é tudo o que passou no cabo:

```text
 1  0.000000  10.20.10.15 → 10.20.30.10  38524 → 80 [SYN]      Seq=0
 2  0.000041  10.20.30.10 → 10.20.10.15  80 → 38524 [SYN, ACK] Seq=0 Ack=1
 3  0.000047  10.20.10.15 → 10.20.30.10  38524 → 80 [ACK]      Seq=1 Ack=1
 4  0.000092  10.20.10.15 → 10.20.30.10  HTTP GET / HTTP/1.1
 5  0.000100  10.20.30.10 → 10.20.10.15  80 → 38524 [ACK]      Seq=1 Ack=76
 6  0.000704  10.20.30.10 → 10.20.10.15  HTTP HTTP/1.1 200 OK
 7  0.000718  10.20.10.15 → 10.20.30.10  38524 → 80 [ACK]      Seq=76 Ack=170
 8  0.000777  10.20.10.15 → 10.20.30.10  38524 → 80 [FIN, ACK] Seq=76 Ack=170
 9  0.000817  10.20.30.10 → 10.20.10.15  80 → 38524 [FIN, ACK] Seq=170 Ack=77
10  0.000818  10.20.10.15 → 10.20.30.10  38524 → 80 [ACK]      Seq=77 Ack=171
```

| Pacotes | O que acontece |
| --- | --- |
| 1 a 3 | O aperto de mão |
| 4 | O pedido, com 75 bytes |
| 5 | “Recebi até o 75, mande o **76**” |
| 6 | A resposta, com 169 bytes |
| 7 | “Recebi, o próximo é o **170**” |
| 8 a 10 | Os dois lados encerram |

O tempo também conta uma história. Entre o 5 e o 6 passaram 0,6 milésimo de segundo. Foi quando **o programa pensou**. Se esse intervalo fosse de 3 segundos, a rede estaria inocente: o servidor confirmou o pedido na hora e demorou para responder.

## O alfabeto do tcpdump

| No tcpdump | Nome | Significa |
| --- | --- | --- |
| `[S]` | SYN | Quero conversar |
| `[S.]` | SYN + ACK | Aceito |
| `[.]` | ACK | Recebi |
| `[P.]` | PSH + ACK | Aqui vão dados |
| `[F.]` | FIN + ACK | Terminei |
| `[R]` ou `[R.]` | RST | Corte agora |

O **ponto** é o ACK. Por isso ele aparece em quase tudo.

## Quando dá errado: três assinaturas

**Porta fechada.** A máquina existe e responde “não” na hora:

```text
10.20.10.15.49052 > 10.20.10.40.9100: Flags [S], seq 2662928108
10.20.10.40.9100 > 10.20.10.15.49052: Flags [R.], ack 2662928109
```

**Firewall descartando.** O mesmo SYN, de novo e de novo, sem resposta:

```text
12  1.006197  34246 → 25 [SYN]
13  2.033243  [TCP Retransmission] 34246 → 25 [SYN]
14  3.057225  [TCP Retransmission] 34246 → 25 [SYN]
15  4.085299  [TCP Retransmission] 34246 → 25 [SYN]
```

**Programa lento.** O aperto de mão é rápido, o pedido é confirmado, e a resposta demora. Falta olhar o servidor, e não a rede.

## O que interessa a quem defende

| Na captura | Hipóteses |
| --- | --- |
| Muitos `[S]` para portas diferentes, quase todos com `[R.]` | Alguém procurando portas abertas |
| Muitos `[S]` para o mesmo serviço, sem o terceiro passo | [Excesso de SYN](/conceitos/tcp-e-udp), ou caminho de volta quebrado |
| `[R]` no meio de uma conversa boa | Programa que caiu, ou equipamento que cortou a conexão |
| Conversa longa, com poucos bytes, em ritmo constante | Monitoramento legítimo, ou programa esperando ordens |

Nenhuma linha é prova sozinha. Junte com o log do servidor e do firewall, no mesmo horário.

- [ ] O aperto de mão se completou?
- [ ] Quem encerrou, e foi com FIN ou com RST?
- [ ] Onde está a maior pausa, e de que lado?
- [ ] Há repetição?

> [!nao] Culpar a rede porque há retransmissão
>
> Alguma repetição é normal, sobretudo no Wi-Fi. Preocupa quando é muita, ou quando se concentra em um só caminho. Compare com uma captura de um dia bom.

> [!atencao] Os números de verdade são enormes
>
> O Wireshark mostra `Seq=0` para facilitar a leitura. No cabo, o número inicial é sorteado: nesta conversa, foi `2201508923`. O sorteio é uma defesa: dificulta que alguém de fora adivinhe o número e se meta na conversa.
