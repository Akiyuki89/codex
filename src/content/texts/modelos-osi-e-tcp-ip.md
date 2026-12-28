> [!definicao]
>
> Um **modelo em camadas** divide o trabalho da rede em andares. Cada andar resolve um problema e entrega o resultado ao de baixo. O **OSI** tem sete andares e virou o vocabulário da área. O **TCP/IP** tem quatro e descreve o que a internet usa de verdade.

> [!analogia] A encomenda embrulhada quatro vezes
>
> Você põe um **bilhete** em uma caixinha. A caixinha vai em uma caixa com o nome do **setor**. Essa caixa vai em outra com o **endereço do prédio**. E a transportadora cola a **etiqueta da próxima parada**. Em cada parada só a etiqueta de fora é trocada. Ninguém no caminho precisa ler o bilhete. No destino, cada um abre a sua caixa e passa o resto adiante.

```animacao
encomenda-embrulhada-cy
```

## Os andares, lado a lado

| OSI | TCP/IP | O que resolve | Endereço usado |
| --- | --- | --- | --- |
| 7 Aplicação, 6 Apresentação, 5 Sessão | Aplicação | O que os programas dizem: HTTP, DNS, SSH | Nome, URL |
| 4 Transporte | Transporte | Entregar ao programa certo: TCP, UDP | Porta |
| 3 Rede | Internet | Achar o caminho entre redes: IP | Endereço IP |
| 2 Enlace, 1 Física | Enlace | Chegar ao aparelho do lado: cabo, Wi-Fi | Endereço MAC |

Quando alguém fala em “camada 7”, está falando do **programa**. “Camada 4” é a **porta**. “Camada 3” é o **IP**. Isso basta para acompanhar quase toda conversa de trabalho.

## Um pacote de verdade, aberto

Neste módulo usamos a rede de uma escola, montada em um Ubuntu 26.04 de teste. A secretaria pede o boletim ao servidor. Este é **um** pacote do pedido, aberto pelo `tshark`, o Wireshark do terminal:

```text
Ethernet II, Src: 02:00:00:00:10:15, Dst: 02:00:00:00:00:01
Internet Protocol Version 4, Src: 10.20.10.15, Dst: 10.20.30.10
Transmission Control Protocol, Src Port: 46982, Dst Port: 80, Seq: 1, Ack: 1, Len: 86
Hypertext Transfer Protocol
```

Leia de cima para baixo: é a encomenda sendo desembrulhada. Há um detalhe que confunde muita gente. O destino do **IP** é o servidor, mas o destino da **placa** (`…00:01`) é o **roteador**. O servidor está em outra rede, e a próxima parada é o roteador. O MAC muda a cada trecho. O IP de destino, em geral, vai até o fim.

## Para que serve na defesa

Cada falha mora em um andar, e cada proteção enxerga até um andar:

| Camada | O que pode dar errado | Onde aparece | O que protege |
| --- | --- | --- | --- |
| 2 | Um aparelho responde no lugar de outro | Troca de MAC, log do switch | [Proteções do switch](/conceitos/dhcp-e-arp), [VLANs](/conceitos/roteadores-switches-e-vlans) |
| 3 | Acesso entre redes que não deviam se falar | Log do firewall | [Segmentação](/conceitos/segmentacao-de-rede) |
| 4 | Serviço exposto, excesso de conexões | `ss`, contadores do TCP | [Firewall](/conceitos/firewall) |
| 7 | Pedido malicioso dentro de uma conexão permitida | Log da aplicação | [WAF](/conceitos/proxy-proxy-reverso-e-waf) e código seguro |

Veja a última linha. Um firewall de camada 4 libera a porta 443 e vai embora. Se o pedido lá dentro for malicioso, ele **não vê**. Por isso a defesa tem mais de uma peça, em mais de um andar.

## Um roteiro para diagnosticar

Suba um andar por vez. Quando um falha, o problema está ali:

```bash
ip -br link                       # 2: a placa está ligada?
ip neigh                          # 2: o roteador respondeu?
ping -c 2 10.20.10.1              # 3: chego ao roteador?
nc -vz 10.20.30.10 80             # 4: a porta aceita conexão?
curl -I http://10.20.30.10/       # 7: o programa responde?
```

> [!nao] Decorar as sete camadas e parar aí
>
> A lista sozinha não resolve nada. Treine a pergunta útil: “em que andar isto acontece, e qual ferramenta enxerga esse andar?”.

> [!atencao] As camadas são um mapa, e o terreno é bagunçado
>
> O TLS não cabe direito em nenhuma camada do OSI, e o ARP fica entre a 2 e a 3. Não perca tempo discutindo o número exato. O que importa é saber quem embrulha quem.
