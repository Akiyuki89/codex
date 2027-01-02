> [!definicao]
>
> **Pacote** é um pedaço de mensagem com um endereço de origem e um de destino. Entre dois servidores da mesma rede, ele passa por até **cinco conferências**. Saber a ordem delas transforma "não conecta" numa lista curta de suspeitos.

> [!analogia] A caixa de cestas
>
> Uma caixa sai do estoque para a loja do bairro vizinho. O conferente do estoque olha a lista de saída. A guarita da rua confere. O motorista lê no mapa por onde ir. A guarita da outra rua confere. O conferente da loja olha a lista de chegada. Se a caixa não chega, alguém dos cinco a segurou, e dá para ir perguntando em ordem.

```animacao
caixa-de-cestas-aws
```

## A ida, em ordem

O programa dos pedidos (`10.20.16.9`, sub-rede de aplicação) quer falar com o banco (`10.20.8.20`, sub-rede de dados, porta 5432):

**Do programa ao banco**

```fluxo
1. Security group do programa, saída | "posso mandar para a 5432?"
2. Network ACL da sub-rede de aplicação, saída
3. Tabela de rotas da sub-rede de aplicação | vence a linha local
4. Network ACL da sub-rede de dados, entrada
5. Security group do banco, entrada | "aceito quem vem do grupo app?"
O pacote chega ao programa do banco
```

Se os dois estivessem na **mesma** sub-rede, os passos 2 e 4 não aconteceriam: a guarita só vê quem cruza a rua.

## A volta

A resposta sai da porta 5432 do banco para uma porta alta do programa, sorteada na ida, como a 49812.

**Do banco ao programa**

```fluxo
Security group do banco | já sabe da conversa e libera sem olhar regra
Network ACL da sub-rede de dados, saída | **não** lembra de nada: precisa de regra para a porta 49812
Tabela de rotas da sub-rede de dados
Network ACL da sub-rede de aplicação, entrada | idem
Security group do programa | lembra, e libera
```

## Simulando as cinco conferências

Este programa imita a ordem acima. Mude uma regra por vez e veja quem barra:

```py caminho.py
from ipaddress import ip_address, ip_network

rede = {
    "app":   {"faixa": "10.20.16.0/20", "sg": "app",   "rotas": {"10.20.0.0/16": "local", "0.0.0.0/0": "nat"}},
    "dados": {"faixa": "10.20.8.0/24",  "sg": "banco", "rotas": {"10.20.0.0/16": "local"}},
}
sg_entra = {"app": [("alb", 3000)], "banco": [("app", 5432)]}
acl = {"app": {"sai": [(0, 65535)], "entra": [(0, 65535)]}, "dados": {"sai": [(0, 65535)], "entra": [(5432, 5432)]}}

def passa(regras, porta):
    return any(a <= porta <= b for a, b in regras)

def viagem(de, para, porta, porta_de_volta=49812):
    destino = ip_network(rede[para]["faixa"])[20]
    rota = max((f for f in rede[de]["rotas"] if destino in ip_network(f)), key=lambda f: ip_network(f).prefixlen)
    provas = [
        ("ACL de saída", passa(acl[de]["sai"], porta)),
        ("rota " + rede[de]["rotas"][rota], True),
        ("ACL de entrada", passa(acl[para]["entra"], porta)),
        ("security group de entrada", (rede[de]["sg"], porta) in sg_entra[rede[para]["sg"]]),
        ("volta: ACL de saída", passa(acl[para]["sai"], porta_de_volta)),
        ("volta: ACL de entrada", passa(acl[de]["entra"], porta_de_volta)),
    ]
    for nome, ok in provas:
        if not ok:
            return f"parou em: {nome}"
    return "chegou e voltou"

print("app -> banco, 5432:", viagem("app", "dados", 5432))
print("app -> banco, 22:  ", viagem("app", "dados", 22))
sg_entra["banco"] = []
print("sem regra no grupo:", viagem("app", "dados", 5432))
sg_entra["banco"] = [("app", 5432)]
acl["dados"]["sai"] = [(443, 443)]
print("ACL sem porta alta:", viagem("app", "dados", 5432))
```

```bash
python3 caminho.py
```

```text saída
app -> banco, 5432: chegou e voltou
app -> banco, 22:   parou em: ACL de entrada
sem regra no grupo: parou em: security group de entrada
ACL sem porta alta: parou em: volta: ACL de saída
```

A última linha é a pegadinha clássica. O pedido **chega** ao banco, o banco responde, e a resposta morre na guarita.

## E quando o destino é a internet?

O endereço de origem muda no meio do caminho. Com um servidor privado que busca um arquivo fora:

| Trecho | Origem | Destino |
| --- | --- | --- |
| Servidor até o NAT | `10.20.16.9:49812` | `198.51.100.7:443` |
| NAT até o portão | `10.20.0.25:1201` (endereço interno do NAT) | `198.51.100.7:443` |
| Portão até o site | `203.0.113.10:1201` (endereço público do NAT) | `198.51.100.7:443` |

Na volta, cada um desfaz a troca que fez. O site só conhece o `203.0.113.10`. Por isso, quando um parceiro pede "o IP de vocês" para liberar, é o do [NAT](/conceitos/nat-gateway-na-aws).

## O erro já diz onde parou

| O que aparece | O que quer dizer | Onde olhar |
| --- | --- | --- |
| `Connection timed out` | O pacote sumiu no caminho | Security group, rota, ACL, nessa ordem |
| `Connection refused` | Chegou ao servidor, e ninguém escuta nessa porta | O programa: está no ar? Escuta em `0.0.0.0` ou só em `127.0.0.1`? |
| `No route to host` | A máquina nem tentou, ou recebeu aviso de recusa | Rede dentro do próprio servidor |
| `Could not resolve host` | O nome não virou endereço | [DNS](/conceitos/dns-privado-e-resolver-na-aws), e não a rede |

Os filtros da AWS não mandam recado: eles descartam em silêncio. Por isso quase todo problema de filtro aparece como **demora**, e quase todo problema de programa aparece **na hora**.

## Mais rápido do que parece

Não existem cinco aparelhos no caminho. Security group, ACL e rota são conferidos pela placa do servidor físico de cada ponta, antes de o pacote ir para o cabo. Entre duas máquinas da mesma zona, a viagem leva uma fração de milissegundo. Entre zonas, algo como 1 milissegundo.

> [!nao] Tamanho do pacote
>
> Dentro da VPC, um pacote pode ter 9.001 bytes. Para a internet, 1.500. Numa [VPN](/conceitos/aws-site-to-site-vpn), ainda menos. Conexão que abre e **trava ao mandar muito** é sintoma de pacote grande demais num trecho que não aceita, com o aviso de erro (ICMP) bloqueado.

> [!atencao] Mude uma coisa de cada vez
>
> Abrir tudo "só para testar" resolve e não ensina onde estava o erro. E a regra aberta costuma ficar. Há uma ferramenta que faz essa investigação por você, sem mandar pacote algum: o [Reachability Analyzer](/conceitos/descobrir-por-que-nao-conecta-reachability-analyzer-na-aws).
