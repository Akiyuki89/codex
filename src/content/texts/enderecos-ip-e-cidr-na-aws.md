> [!definicao]
>
> **Endereço IP** é o número que identifica um computador na rede, como `10.0.0.5`. **CIDR** (lê-se "cáider") é o jeito curto de escrever uma **faixa** deles: `10.0.0.0/24` quer dizer "do 10.0.0.0 ao 10.0.0.255".

> [!analogia] Os boxes do mercado
>
> No mercado municipal, o box 3-17 fica no corredor 3, número 17. Quando a administração diz "o corredor 3 inteiro é das frutas", ela não precisa listar os boxes: a primeira parte do número está **travada**, e a segunda varia. CIDR é isso. O número depois da barra diz quanto do endereço está travado.

```animacao
corredor-do-mercado-aws
```

## Lendo a barra

Um endereço IPv4 tem quatro números de 0 a 255. Por dentro, cada um ocupa 8 **bits** (zeros e uns), e o total é 32 bits. A barra diz quantos bits, contando da esquerda, **não mudam**.

**Lendo 10.0.3.0/24**

```fluxo
24 bits travados | são os três primeiros números: 10.0.3
32 - 24 = 8 bits livres | o último número
2 elevado a 8 = 256 | endereços na faixa
Do 10.0.3.0 ao 10.0.3.255
```

Cada vez que a barra **aumenta** um, a faixa cai pela metade. Um /25 tem 128. Um /23 tem 512. É o contrário do que o olho espera, e é a confusão mais comum do assunto.

## Deixe o computador fazer a conta

O Python traz uma calculadora de redes pronta. Este programa lista as faixas que você vai usar, já descontando o que a AWS reserva:

```py faixas.py
import ipaddress

for faixa in ["10.0.0.0/16", "10.0.0.0/20", "10.0.0.0/24", "10.0.0.0/26", "10.0.0.0/28"]:
    rede = ipaddress.ip_network(faixa)
    print(f"{faixa:<14} {str(rede[0])} a {str(rede[-1]):<14} {rede.num_addresses:>6} no total, {rede.num_addresses - 5:>6} para usar")
```

```bash
python3 faixas.py
```

```text saída
10.0.0.0/16    10.0.0.0 a 10.0.255.255    65536 no total,  65531 para usar
10.0.0.0/20    10.0.0.0 a 10.0.15.255      4096 no total,   4091 para usar
10.0.0.0/24    10.0.0.0 a 10.0.0.255        256 no total,    251 para usar
10.0.0.0/26    10.0.0.0 a 10.0.0.63          64 no total,     59 para usar
10.0.0.0/28    10.0.0.0 a 10.0.0.15          16 no total,     11 para usar
```

## Os cinco que somem

Em **toda** sub-rede, a AWS fica com cinco endereços. Na faixa `10.0.0.0/24`:

| Endereço | Para quê |
| --- | --- |
| `10.0.0.0` | O nome da própria rede |
| `10.0.0.1` | O roteador: a primeira parada de quem quer sair da sub-rede |
| `10.0.0.2` | O servidor de nomes ([DNS](/conceitos/dns)) |
| `10.0.0.3` | Guardado para uso futuro |
| `10.0.0.255` | Seria a "mensagem para todos", que não existe na AWS, mas fica reservado |

O primeiro servidor de verdade recebe, no melhor caso, o `.4`. Numa sub-rede /28, de 16 endereços, sobram 11. Veja a AWS contando, no [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```bash
aws ec2 create-subnet --vpc-id $VPC --cidr-block 10.0.3.0/24 --query 'Subnet.{Faixa:CidrBlock,Livres:AvailableIpAddressCount}'
```

```json
{
    "Faixa": "10.0.3.0/24",
    "Livres": 251
}
```

## Quais números usar

Três faixas foram separadas no mundo todo para redes particulares. Ninguém as usa na internet, então não há conflito com sites:

| Faixa | Tamanho | Onde se vê |
| --- | --- | --- |
| `10.0.0.0/8` | 16 milhões | Empresas e nuvem |
| `172.16.0.0/12` | 1 milhão | Docker, VPC padrão da AWS (`172.31.0.0/16`) |
| `192.168.0.0/16` | 65 mil | O roteador da sua casa |

Há ainda a `100.64.0.0/10`, que aparece quando as outras acabam, em [redes de contêineres](/conceitos/rede-de-pods-com-o-vpc-cni) por exemplo.

## Os dois limites da AWS

Uma rede pode ter de /28 a **/16**. Pedir o bloco 10 inteiro é o primeiro erro de quase todo mundo:

```bash
aws ec2 create-vpc --cidr-block 10.0.0.0/8
```

```text saída
aws: [ERROR]: An error occurred (InvalidVpc.Range) when calling the CreateVpc operation: The CIDR '10.0.0.0/8' is invalid.
```

O outro limite é de escolha: **a faixa principal da rede não muda depois**. Dá para acrescentar mais faixas (cinco por padrão, até 50 com pedido), mas não para trocar a primeira.

## Pertence ou não pertence?

A pergunta "este endereço está nesta faixa?" é a base das rotas e dos filtros. O mesmo Python responde:

```py pertence.py
import ipaddress

def esta(ip, faixa):
    return ipaddress.ip_address(ip) in ipaddress.ip_network(faixa)

print("10.0.3.77 em 10.0.3.0/24?", esta("10.0.3.77", "10.0.3.0/24"))
print("10.0.4.77 em 10.0.3.0/24?", esta("10.0.4.77", "10.0.3.0/24"))
print("10.0.4.77 em 10.0.0.0/16?", esta("10.0.4.77", "10.0.0.0/16"))
print("200.1.2.3 em 0.0.0.0/0? ", esta("200.1.2.3", "0.0.0.0/0"))
```

```bash
python3 pertence.py
```

```text saída
10.0.3.77 em 10.0.3.0/24? True
10.0.4.77 em 10.0.3.0/24? False
10.0.4.77 em 10.0.0.0/16? True
200.1.2.3 em 0.0.0.0/0?  True
```

`0.0.0.0/0` trava zero bits. É **qualquer endereço do mundo**. Você vai encontrá-lo nas rotas ("o resto vai para a rua") e, com cuidado, nos filtros ("qualquer pessoa pode entrar"). Um endereço só se escreve com **/32**: `203.0.113.10/32`.

> [!nao] Por que não usar 192.168
>
> Funciona, mas é a faixa do roteador de casa. No dia em que alguém ligar a casa à rede da empresa por [VPN](/conceitos/aws-client-vpn), o computador não vai saber qual dos dois 192.168.0.10 você quer.

> [!atencao] Faixa pequena é dívida
>
> Uma rede /24 parece suficiente para três servidores. Com contêineres, cada um pode ocupar um endereço, e balanceadores e funções também pegam os seus. Endereço particular é de graça: comece com /16 e veja [como dividir](/conceitos/planejar-os-enderecos-na-aws).
