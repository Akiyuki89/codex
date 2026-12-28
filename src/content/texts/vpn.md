> [!definicao]
>
> Uma **VPN** cria um **túnel**: um caminho cifrado entre duas pontas, por cima de uma rede qualquer. Quem está no meio vê passar pacotes embaralhados. Na ponta, eles são abertos e seguem como se a máquina estivesse ali dentro.

> [!analogia] O carro-forte na avenida
>
> O **carro-forte** usa a mesma avenida que todo mundo. Quem está na calçada vê que ele passou, a que horas e para onde foi. Não vê o que há dentro. Mas repare no que ele **não** faz: se alguém carregou uma caixa estragada na saída, ela chega estragada, muito bem protegida. E, ao chegar, o motorista entrega na **doca**. Ninguém lhe dá a chave do prédio inteiro.

```animacao
carro-forte-na-avenida-cy
```

## Dois usos, um nome

| | Acesso remoto | Entre unidades |
| --- | --- | --- |
| Liga | Uma pessoa à empresa | Um escritório a outro, ou à nuvem |
| Ferramentas | WireGuard, OpenVPN, IPsec | IPsec, WireGuard, [VPN do provedor](/conceitos/cloud-vpn-e-interconnect) |
| Cuidado principal | A conta e o aparelho da pessoa | O que cada lado alcança no outro |

As VPNs comerciais “de privacidade” são um terceiro caso: [mudam quem vê o seu tráfego](/conceitos/ip-proxy-e-vpn), do provedor de internet para a empresa da VPN.

## A diretora trabalha de casa

Usamos o **WireGuard**, que faz parte do Linux. Cada aparelho tem um par de chaves, como no SSH. A privada nunca sai dele:

```bash
umask 077
wg genkey | tee privada.key | wg pubkey > publica.key
```

```ini wg0.conf na escola
[Interface]
PrivateKey = <chave privada da escola>
ListenPort = 51820

[Peer]
PublicKey = <chave pública da diretora>
AllowedIPs = 10.20.90.2/32
```

```ini wg0.conf em casa
[Interface]
PrivateKey = <chave privada da diretora>

[Peer]
PublicKey = <chave pública da escola>
Endpoint = 203.0.113.2:51820
AllowedIPs = 10.20.30.0/24
PersistentKeepalive = 25
```

`AllowedIPs` faz dois trabalhos. Na **saída**, diz o que vai pelo túnel. Na **chegada**, diz quais endereços aquela chave pode usar. A diretora é `10.20.90.2` e mais ninguém.

Falta dar um endereço a cada ponta do túnel. Com o `wg-quick`, isso é uma linha `Address =` em `[Interface]`.

## O que se vê de fora e de dentro

O mesmo acesso ao boletim, capturado em dois pontos do roteador:

```text na internet
IP 192.0.2.20.32855 > 203.0.113.2.51820: UDP, length 160
IP 203.0.113.2.51820 > 192.0.2.20.32855: UDP, length 256
```

```text dentro do túnel
IP 10.20.90.2.36916 > 10.20.30.10.80: Flags [P.], length 75: HTTP: GET / HTTP/1.1
IP 10.20.30.10.80 > 10.20.90.2.36916: Flags [P.], length 168: HTTP: HTTP/1.1 200 OK
```

De fora: dois endereços, a hora e o tamanho. De dentro: o pedido inteiro.

## Entrar não é poder tudo

Este é o erro mais caro. A pessoa entra na VPN e alcança **tudo**. Se a conta dela for roubada, o invasor também alcança. No roteador da escola, a diretora só chega ao boletim:

```text
iifname "wg0" oifname "lan.30" ip daddr 10.20.30.10 tcp dport 80 accept
```

O restante cai na política de negar do [firewall](/conceitos/firewall).

## Modelo mental das falhas

| Falha | Impacto | Como limitar |
| --- | --- | --- |
| Senha da VPN vazada | Entrada com cara de funcionário | Dois fatores, e chave por aparelho |
| Equipamento sem correção | Invasão pela própria porta de entrada | Atualização urgente, e painel fechado para a internet |
| Aparelho pessoal infectado | O problema viaja pelo túnel | Exigir aparelho gerenciado, e liberar pouco |
| Conta de quem saiu | Acesso esquecido por anos | Revogar no mesmo dia |

## Como detectar

```bash
sudo wg show
```

```text
peer: 7a1J8IR/iPxq/dpf3gxJPT3IcEFHCIZufu8rmMXSrgY=
  endpoint: 192.0.2.20:32855
  allowed ips: 10.20.90.2/32
  latest handshake: 1 second ago
  transfer: 644 B received, 188 B sent
```

Pergunte: este aparelho deveria estar ligado **agora**? Veio **deste** endereço antes? O volume faz sentido? Outros sinais são a mesma conta em duas cidades ao mesmo tempo, muitas falhas de login seguidas de um acerto, e uma máquina da VPN testando portas da rede.

- [ ] Uma chave por aparelho, com o nome do dono anotado
- [ ] Dois fatores no login, quando a VPN usa senha
- [ ] Regras de firewall próprias para quem vem do túnel
- [ ] Registro de entradas guardado fora do equipamento

> [!nao] Pôr a VPN e esquecer do resto
>
> O túnel não limpa o que passa por ele. Um programa malicioso no notebook da diretora viaja cifrado e bem protegido até a escola.

> [!atencao] Tudo pelo túnel ou só o da empresa?
>
> No ***split tunnel***, só o tráfego da empresa vai pela VPN, como no nosso exemplo. É mais leve, mas a empresa não vê o resto. No túnel completo (`AllowedIPs = 0.0.0.0/0, ::/0`), tudo passa por ela. Se escolher o completo, não esqueça o `::/0`: sem ele, o IPv6 sai por fora.
