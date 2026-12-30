> [!definicao]
>
> O **Wireshark** captura e **interpreta** o tráfego de rede: em vez de bytes, mostra “fulano pediu esta página”. O **tshark** é o mesmo motor sem janela. A [primeira captura](/conceitos/capturar-pacotes-com-wireshark) já foi feita na Base. Aqui, ele vira ferramenta de trabalho.

> [!analogia] O microscópio da aula de ciências
>
> Ninguém põe a folha inteira na lâmina. Primeiro se olha a olho nu, escolhe-se a mancha estranha, corta-se um pedacinho. Quem começa pelo aumento máximo vê muita coisa bonita e não sabe de que parte da folha é.

```animacao
microscopio-da-aula
```

## Do geral para o detalhe

| Ordem | Onde fica | Responde |
| --- | --- | --- |
| 1 | Estatísticas → **Hierarquia de protocolos** | que tipos de conversa há? |
| 2 | Estatísticas → **Conversas** | quem falou com quem, e quanto? |
| 3 | um **filtro** para a conversa escolhida | o que disseram? |
| 4 | Seguir → **fluxo TCP** | a conversa inteira, em ordem |

Quem começa pelo quarto se perde em cem mil linhas.

## Um caso: “o portal está lento”

Eva diz que é a rede. Leo diz que é o portal. A captura desempata. Aqui, um serviço de teste em `127.0.0.1` responde rápido em uma página e devagar em outra:

**Quem falou com quem:**

```bash
tshark -r lento.pcap -q -z conv,ip
```

```text saída
127.0.0.1 <-> 127.0.0.1 0 0 bytes 48 4012 bytes 48 4012 bytes 0.000000000 0.9124
```

Tudo em uma única conversa local, 48 pacotes. Nada estranho no volume.

**Quanto demorou cada resposta:**

```bash
tshark -r lento.pcap -Y http.response -T fields -e http.response_for.uri -e http.time
```

```text saída
http://127.0.0.1:8088/	0.000516000
http://127.0.0.1:8088/horario	0.000346000
http://127.0.0.1:8088/boletim	0.900492000
http://127.0.0.1:8088/avisos	0.000377000
```

Uma página leva quase um segundo e as outras, milésimos. Se a rede fosse o problema, **todas** sofreriam. Falta uma prova, o tempo do aperto de mãos, que não depende do programa:

```bash
tshark -r lento.pcap -Y 'tcp.flags.syn==1 && tcp.flags.ack==1' -T fields -e tcp.analysis.initial_rtt
```

```text saída
0.000006 s
0.000005 s
0.000005 s
0.000005 s
```

A rede responde em uma fração de milésimo. O problema está na página do boletim, provavelmente no banco. Leo abre o chamado com as duas saídas coladas, e não há discussão.

## Filtros que resolvem

| Quero ver | Filtro de exibição |
| --- | --- |
| uma máquina | `ip.addr == 10.20.1.8` |
| nomes consultados | `dns.flags.response == 0` |
| erros do servidor web | `http.response.code >= 500` |
| conexões recusadas | `tcp.flags.reset == 1` |
| pacotes repetidos | `tcp.analysis.retransmission` |
| nome do site em TLS | `tls.handshake.extensions_server_name` |

O filtro de **captura** é outra língua, a do tcpdump: `host 10.20.1.8 and port 443`. Digitar um no lugar do outro dá campo vermelho.

## O que ele não faz

- **Não abre HTTPS.** Vê destino, tamanho e horário. Para ler o conteúdo, só com as chaves da **sua** sessão, exportadas pelo navegador em teste.
- **Não vê a rede toda.** Em um switch, você enxerga o que é seu. Para o resto existe a porta espelhada.
- **Não avisa.** Isso é trabalho do [Suricata](/conceitos/suricata-e-snort) e do [Zeek](/conceitos/zeek-o-diario-da-rede).

## Privacidade

Uma captura guarda nomes consultados, endereços e às vezes senhas de sistemas antigos.

- [ ] Só com autorização e motivo escrito.
- [ ] Filtro de captura apertado, tempo curto.
- [ ] Arquivo cifrado, com data para apagar.
- [ ] Antes de compartilhar, recorte só a conversa que importa.

Os próprios dissecadores já tiveram falhas. Abra captura de origem duvidosa em máquina separada, e mantenha o programa atualizado.

> [!nao] Medido no laboratório
>
> A lentidão foi colocada de propósito no serviço de teste. Tudo passou pela interface interna da máquina.

> [!atencao] Capture um dia bom
>
> Guarde uma captura curta do sistema funcionando bem. No dia ruim, abra as duas lado a lado. A diferença salta antes de qualquer filtro.

## Fontes

- [Wireshark: guia do usuário](https://www.wireshark.org/docs/wsug_html_chunked/)
- [Wireshark: filtros de exibição](https://wiki.wireshark.org/DisplayFilters)
