> [!definicao]
>
> **AWS Transit Gateway** é um roteador gerenciado que fica no meio. Cada rede faz **uma** ligação com ele, e as tabelas dele decidem quem alcança quem.

> [!analogia] A rodoviária
>
> Vinte cidades com ônibus direto entre todas pediriam cento e noventa linhas. Com uma rodoviária no centro, são vinte. Cada cidade manda seu ônibus até lá. E é o **painel** da rodoviária que diz de qual plataforma se vai para onde. Se não há linha no painel, ninguém embarca, mesmo que o ônibus exista.

```animacao
rodoviaria-da-regiao-aws
```

## As quatro palavras

| Palavra | O que é |
| --- | --- |
| **Anexo** (*attachment*) | A ligação de uma rede com o centro |
| **Associação** | Qual tabela **este** anexo consulta ao sair. Uma só |
| **Propagação** | Em quais tabelas o endereço deste anexo aparece. Quantas quiser |
| **Tabela de rotas do TGW** | O painel: tal faixa vai para tal anexo |

Associação é "de onde eu leio". Propagação é "onde me anuncio". Quem entende essas duas entende o serviço.

## Produção e teste que não se falam

Três redes: produção, teste e ferramentas compartilhadas. As duas primeiras usam as ferramentas, e não se enxergam.

**Dois painéis**

```fluxo
Painel "ambientes" | lido por produção e por teste. Só tem a linha das ferramentas
Painel "compartilhado" | lido pelas ferramentas. Tem produção e teste
Produção procura teste no painel dela | não há linha. O pacote é descartado
```

O mesmo desenho, em programa:

```py paineis.py
from ipaddress import ip_address, ip_network

faixa = {"producao": "10.20.0.0/16", "teste": "10.30.0.0/16", "ferramentas": "10.40.0.0/16"}
associado = {"producao": "ambientes", "teste": "ambientes", "ferramentas": "compartilhado"}
propaga = {"producao": ["compartilhado"], "teste": ["compartilhado"], "ferramentas": ["ambientes"]}

paineis = {}
for anexo, tabelas in propaga.items():
    for t in tabelas:
        paineis.setdefault(t, {})[ip_network(faixa[anexo])] = anexo

def vai(de, ip):
    painel = paineis[associado[de]]
    return next((a for f, a in painel.items() if ip_address(ip) in f), "sem linha: descartado")

def conversa(a, b):
    ida, volta = vai(a, faixa[b].replace("0.0/16", "0.9")), vai(b, faixa[a].replace("0.0/16", "0.9"))
    return "falam" if (ida, volta) == (b, a) else f"não falam (ida: {ida})"

print("produção e ferramentas:", conversa("producao", "ferramentas"))
print("teste e ferramentas:   ", conversa("teste", "ferramentas"))
print("produção e teste:      ", conversa("producao", "teste"))
```

```bash
python3 paineis.py
```

```text saída
produção e ferramentas: falam
teste e ferramentas:    falam
produção e teste:       não falam (ida: sem linha: descartado)
```

## Criar

Desligue as tabelas automáticas. No padrão, **todo mundo fala com todo mundo**:

```bash
TGW=$(aws ec2 create-transit-gateway --description "centro da quitanda" \
  --options DefaultRouteTableAssociation=disable,DefaultRouteTablePropagation=disable \
  --query TransitGateway.TransitGatewayId --output text)

ANEXO=$(aws ec2 create-transit-gateway-vpc-attachment --transit-gateway-id $TGW \
  --vpc-id $VPC --subnet-ids $SUB \
  --query TransitGatewayVpcAttachment.TransitGatewayAttachmentId --output text)

PAINEL=$(aws ec2 create-transit-gateway-route-table --transit-gateway-id $TGW \
  --query TransitGatewayRouteTable.TransitGatewayRouteTableId --output text)

aws ec2 associate-transit-gateway-route-table --transit-gateway-route-table-id $PAINEL \
  --transit-gateway-attachment-id $ANEXO --query 'Association.[ResourceType,State]' --output text
```

```text saída
vpc	associated
```

Cada VPC ainda precisa da própria rota apontando para o centro:

```bash
aws ec2 create-route --route-table-id $RT --destination-cidr-block 10.0.0.0/8 --transit-gateway-id $TGW
```

```json
{
    "Return": true
}
```

A linha `10.20.0.0/16 local` é mais específica e continua vencendo para o que é de dentro. Os comandos rodaram num [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

Use sub-redes **só para os anexos**, do tamanho /28, uma em cada zona. Um servidor numa zona sem anexo não alcança o centro.

## Quanto custa

Três VPCs ligadas, com 1 TB passando no mês, em 1º de janeiro de 2027:

```bash
python3 -c 'a=3*730*0.09; b=1000*0.02; print(f"ligações US$ {a:.2f} + tráfego US$ {b:.2f} = US$ {a+b:.2f}".replace(".", ","))'
```

```text saída
ligações US$ 197,10 + tráfego US$ 20,00 = US$ 217,10
```

Paga-se por anexo mesmo sem uso. Com trinta contas, só as ligações passam de US$ 1.900 por mês. Compartilhe **um** centro entre as contas da organização, com o [RAM](/conceitos/compartilhar-recursos-com-aws-ram), em vez de criar vários.

## Números e armadilhas

- Até 5.000 anexos, 20 tabelas e 10.000 rotas por centro. Cada anexo de VPC passa até 100 Gbps por zona.
- Pacotes de até 8.500 bytes. Os maiores são descartados.
- Ele é **da região**. Para outra região, ligam-se dois centros, ou usa-se o [Cloud WAN](/conceitos/rede-global-com-aws-cloud-wan).
- Não resolve faixas de endereços repetidas entre VPCs.
- Com firewall no meio, ligue o **modo appliance** no anexo dele. Sem isso, ida e volta podem passar por zonas diferentes, e o firewall derruba.

```ramos
Compensa para você?
Duas ou três redes -> Peering, sem preço por hora
Cinco ou mais, ou um escritório que fala com todas -> Transit Gateway
Saída para a internet centralizada e inspecionada -> Transit Gateway com firewall
Só alguns serviços precisam ser vistos entre contas -> VPC Lattice ou PrivateLink
```

> [!nao] Recusar é uma rota também
>
> Uma linha do tipo `blackhole` no painel descarta uma faixa de propósito. Serve para garantir que teste nunca alcance produção, mesmo que alguém propague por engano.

> [!atencao] O padrão liga tudo com tudo
>
> Um centro criado com as opções padrão junta a rede de teste do estagiário com a do banco de produção no mesmo painel. Separar depois, com sistemas no ar, é bem mais trabalhoso.
