> [!definicao]
>
> O **Wireshark** grava os pacotes que passam por uma placa de rede e mostra cada um por dentro. O arquivo gravado se chama **pcap**. O **TShark** é o mesmo motor, sem janelas, para usar no terminal.

> [!analogia] O replay em câmera lenta
>
> No campo, o jogador jura que não tocou na bola. O juiz pede o **replay**. Em câmera lenta, quadro a quadro, dá para ver quem tocou primeiro. O Wireshark é essa cabine. O programa diz “eu mandei”, o servidor diz “não chegou”, e a gravação mostra o lance. Mas ninguém assiste a 90 minutos em câmera lenta: você vai direto ao **minuto certo**. Isso é o filtro.

```animacao
replay-camera-lenta-cy
```

## Antes de capturar

Uma captura grava conversas de outras pessoas. Antes de começar:

- [ ] A rede é sua, ou há autorização por escrito, com prazo
- [ ] Você sabe que pergunta quer responder
- [ ] O arquivo vai para um lugar protegido e tem data para ser apagado

Não abra o Wireshark como administrador. Ele lê dados de qualquer um, e já teve falhas nesses leitores. O projeto [recomenda](https://wiki.wireshark.org/CaptureSetup/CapturePrivileges) dar a permissão só ao `dumpcap`, a peça pequena que grava. No Ubuntu:

```bash
sudo dpkg-reconfigure wireshark-common     # responda "sim"
sudo usermod -aG wireshark "$USER"         # e entre de novo na sessão
```

## As três partes da tela

1. **Lista de pacotes**: uma linha por pacote, com hora, origem, destino e resumo.
2. **Detalhes**: o pacote escolhido, [camada por camada](/conceitos/modelos-osi-e-tcp-ip).
3. **Bytes**: o conteúdo cru.

Sem tela, o `tshark` lê o mesmo arquivo com os mesmos filtros:

```bash
tshark -r captura.pcap -Y 'http.request'
```

## Dois filtros, duas línguas

| | Filtro de captura | Filtro de exibição |
| --- | --- | --- |
| Decide | O que vai para o arquivo | O que aparece na tela |
| Se errar | O pacote se perdeu | É só mudar o filtro |
| Exemplo | `host 10.20.30.10 and tcp port 80` | `ip.addr == 10.20.30.10 && tcp.port == 80` |

Em uma captura da secretaria com 15 pacotes, testamos estes filtros de exibição:

| Filtro | Mostra | Achou |
| --- | --- | --- |
| `http.request` | Pedidos HTTP | 1 |
| `ip.addr == 198.51.100.80` | Tudo de um endereço | 4 |
| `tcp.stream == 0` | A primeira conversa inteira | 10 |
| `tcp.flags.syn == 1 && tcp.flags.ack == 0` | Tentativas de abrir conexão | 6 |
| `tcp.analysis.retransmission` | Pacotes repetidos | 3 |

Seis tentativas e três repetidas: alguém está chamando e não é atendido. Os 4 pacotes para `198.51.100.80` são **a mesma** tentativa, repetida.

## Ver a conversa como texto

No menu, *Seguir → Fluxo TCP*. No terminal:

```bash
tshark -r captura.pcap -qz follow,tcp,ascii,0
```

```text
GET / HTTP/1.1
Host: boletim.escola.example
User-Agent: curl/8.18.0

HTTP/1.0 200 OK
Content-Length: 20

boletim da ana: 9,5
```

A nota da Ana está ali, legível para quem estiver no caminho. Este é o argumento mais curto a favor do HTTPS em sistemas **internos**.

## Por onde começar em uma captura desconhecida

```bash
tshark -r captura.pcap -qz io,phs          # que protocolos há?
tshark -r captura.pcap -qz endpoints,ip    # quem fala mais?
tshark -r captura.pcap -qz conv,tcp        # quem fala com quem?
tshark -r captura.pcap -qz expert          # o que o próprio Wireshark estranhou?
```

Os mesmos relatórios estão no menu *Estatísticas* e em *Analisar → Informação especialista*. Vá do geral para o particular. Quem começa pelo pacote 1 e segue em ordem se perde.

## E o que está cifrado?

O Wireshark mostra que há TLS, mas não o conteúdo. Para depurar um **programa seu**, navegadores e o `curl` conseguem gravar as chaves da sessão em um arquivo, com a variável `SSLKEYLOGFILE`. Trate esse arquivo como uma senha e apague ao terminar. Se achar essa variável ligada em uma máquina sem que ninguém a tenha pedido, investigue.

> [!nao] Capturar tudo, por horas, “para garantir”
>
> O arquivo enche o disco, ninguém consegue ler, e você guardou dados pessoais sem motivo. Reproduza o problema com a captura ligada, por um minuto, e com filtro.

> [!atencao] O lugar da captura muda o que se vê
>
> O switch só entrega à sua porta o que é seu. Para ver o tráfego de outra máquina, capture **nela**, no roteador, ou em uma porta de espelhamento configurada no switch. As versões atuais, em dezembro de 2026, são a 5.0 e a 4.6. Nossos exemplos usaram o TShark 4.6.4.
