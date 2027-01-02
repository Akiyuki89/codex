> [!definicao]
>
> **AWS Site-to-Site VPN** liga duas redes inteiras, a do escritório e a VPC, por um **túnel cifrado** que passa pela internet. Os computadores dos dois lados se falam pelos endereços internos, e nem sabem que há um túnel.

> [!analogia] O carro-forte na avenida
>
> O dinheiro da quitanda precisa ir ao banco. Não há rua particular, só a avenida de todo mundo. A solução é um carro-forte: ele anda no mesmo trânsito, pega o mesmo congestionamento, mas ninguém vê nem mexe no que vai dentro. E a empresa manda **dois** carros, por caminhos diferentes.

```animacao
carro-forte-na-avenida-aws
```

## As três peças

**Do caixa da loja até a VPC**

```fluxo
Computador da loja | 192.168.0.25
Roteador da loja | o "customer gateway", com endereço público fixo
Internet | dois túneis IPsec, cifrados
Ponta da AWS | VPN Gateway, preso a uma VPC, ou Transit Gateway, para várias
Servidor | 10.20.16.9
```

O **customer gateway** da AWS é só um cadastro: "o meu roteador atende neste endereço". O aparelho de verdade é seu.

## Criar o lado da AWS

```bash
# o roteador da loja
ORIGEM=$(aws ec2 create-customer-gateway --type ipsec.1 --bgp-asn 65010 \
  --ip-address 203.0.113.50 --query CustomerGateway.CustomerGatewayId --output text)

# a ponta da AWS, presa à VPC
DESTINO=$(aws ec2 create-vpn-gateway --type ipsec.1 --query VpnGateway.VpnGatewayId --output text)
aws ec2 attach-vpn-gateway --vpn-gateway-id $DESTINO --vpc-id $VPC > /dev/null

# a conexão, com os dois túneis
aws ec2 create-vpn-connection --type ipsec.1 \
  --customer-gateway-id $ORIGEM --vpn-gateway-id $DESTINO > /dev/null

aws ec2 describe-vpn-gateways --vpn-gateway-ids $DESTINO \
  --query 'VpnGateways[0].VpcAttachments[0].State' --output text
aws ec2 describe-customer-gateways --customer-gateway-ids $ORIGEM \
  --query 'CustomerGateways[0].[IpAddress,BgpAsn]' --output text
```

```text saída
attached
203.0.113.50	65010
```

Falta a VPC aprender as faixas do outro lado. `enable-vgw-route-propagation`, com a tabela de rotas e o VPN Gateway, faz isso sozinho. A saída é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): nenhum túnel existe ali. Na conta real, a criação leva alguns minutos, e a AWS oferece para baixar a **configuração pronta** do seu roteador, para dezenas de marcas. Ela contém as senhas dos túneis: trate o arquivo como segredo.

## Dois túneis, sempre

A AWS faz manutenção nas pontas, uma por vez. Quem configurou **só um** túnel sai do ar nesse dia. É a causa mais comum de "a VPN caiu sozinha".

| Como as rotas são aprendidas | O que acontece quando um túnel cai |
| --- | --- |
| **BGP** (os roteadores conversam) | Troca em segundos, sozinho |
| **Estáticas** (escritas à mão) | Depende do seu roteador perceber |

Ligue também um alarme na medida `TunnelState` do CloudWatch, para saber que um caiu **antes** de cair o segundo.

## Conecta, mas trava ao mandar arquivo

É o defeito clássico. O pacote ganha uma embalagem de cifra e fica grande demais para a internet. A conta:

```py embalagem.py
internet = 1500
mtu_tunel = 1446                 # o maior pacote que a AWS aceita dentro do túnel
ip, tcp = 20, 20
print("embalagem da cifra:", internet - mtu_tunel, "bytes")
print("dados por pacote, sem túnel:", internet - ip - tcp)
print("dados por pacote, no túnel: ", mtu_tunel - ip - tcp)
for tamanho in (64, 1400, 1460):
    print(f"bloco de {tamanho}:", "passa" if tamanho <= mtu_tunel - ip - tcp else "não passa inteiro")
```

```bash
python3 embalagem.py
```

```text saída
embalagem da cifra: 54 bytes
dados por pacote, sem túnel: 1460
dados por pacote, no túnel:  1406
bloco de 64: passa
bloco de 1400: passa
bloco de 1460: não passa inteiro
```

Mensagens pequenas passam: o login funciona, a tela abre. A primeira resposta grande emperra. O conserto é no roteador da loja: ajustar o **MSS** do TCP para um valor abaixo disso. O valor exato depende da cifra, e vem na configuração pronta que a AWS gera para o aparelho.

## Velocidade

Um túnel padrão vai até **1,25 Gbps**. Há um túnel **largo**, de até 5 Gbps, que custa mais. Com Transit Gateway e BGP, dá para usar vários túneis somados. E existe um modo para **muitos escritórios pequenos**, o concentrador, com até 100 locais e 100 Mbps em cada túnel.

Nada disso muda a internet no meio. O atraso de hoje pode não ser o de amanhã. Quem precisa de constância olha o [Direct Connect](/conceitos/aws-direct-connect).

## Quanto custa

Em São Paulo, em 1º de janeiro de 2027: US$ 0,05 por hora por conexão, mais a saída de dados. Uma loja com 200 GB saindo por mês, dos quais 100 são livres:

```bash
python3 -c 'print(f"conexão US$ {730*0.05:.2f} + saída US$ {100*0.15:.2f} = US$ {730*0.05+100*0.15:.2f} por mês".replace(".", ","))'
```

```text saída
conexão US$ 36,50 + saída US$ 15,00 = US$ 51,50 por mês
```

O túnel largo custa US$ 0,60 por hora, perto de US$ 438 por mês.

```ramos
Que ligação a loja precisa?
Algumas pessoas em casa acessam sistemas internos -> Client VPN
Um escritório com rede própria e um sistema no servidor local -> Site-to-Site VPN
Dezenas de filiais -> VPN com Transit Gateway ou concentrador
Terabytes por dia ou atraso que não pode variar -> Direct Connect, com VPN de reserva
Só um sistema da loja chama uma API sua -> HTTPS comum. Nem precisa de VPN
```

> [!nao] Faixas que se repetem
>
> Quase todo roteador de loja usa `192.168.0.0/24` ou `192.168.1.0/24`. Ao ligar a segunda filial, as duas têm a mesma faixa. Renumere antes, ou traduza os endereços no roteador de cada filial.

> [!atencao] O túnel liga as duas casas
>
> Um computador infectado na loja passa a alcançar a VPC. Nos [security groups](/conceitos/security-groups-e-network-acls-na-aws), libere para a faixa da loja só as portas que ela usa, e não a rede inteira.
