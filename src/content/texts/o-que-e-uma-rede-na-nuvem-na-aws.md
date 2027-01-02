> [!definicao]
>
> **Rede** é o conjunto de endereços e caminhos que permite a um computador mandar mensagens a outro. **Rede na nuvem** é a mesma coisa, só que desenhada com comandos: a AWS cuida dos cabos e dos aparelhos, e você decide os endereços, as divisões, as entradas e as saídas.

> [!analogia] O galpão alugado
>
> A quitanda da Jandira cresceu e alugou um galpão vazio. O terreno, o telhado e a fiação da rua são do dono. Mas quem decide onde fica o balcão, onde fica a câmara fria e qual porta dá para a rua é ela. Se ela não abrir porta nenhuma, ninguém entra, mesmo com a rua cheia de gente passando.

```animacao
galpao-vazio-aws
```

## O problema que ela resolve

O aplicativo da quitanda tem três peças: o programa que recebe os pedidos, o banco de dados e uma tela de administração. Se as três ficarem na internet aberta, qualquer pessoa do mundo pode bater na porta do banco. Robôs fazem isso o dia todo, testando senhas.

O que se quer é o contrário:

**O caminho permitido**

```fluxo
Cliente no celular | vem da internet
Porta da frente | a única coisa com endereço público
Programa dos pedidos | só aceita a porta da frente
Banco de dados | só aceita o programa
```

A rede é quem garante esse caminho. Mesmo que alguém descubra a senha do banco, não há estrada que leve até ele.

## As peças que você vai conhecer

Cada peça tem um artigo neste módulo. Por enquanto, veja só quem contém quem:

```arvore
Região
└── VPC # a sua rede particular
    ├── Internet-Gateway # o portão para a rua
    ├── Tabela-de-rotas # as placas: por onde ir
    ├── Zona-de-disponibilidade-A # um prédio da AWS
    │   ├── Sub-rede-pública # um pedaço com caminho para a rua
    │   └── Sub-rede-privada # um pedaço sem entrada pela rua
    └── Zona-de-disponibilidade-B # outro prédio
        ├── Sub-rede-pública
        └── Sub-rede-privada
```

## Como uma rede de mentira funciona de verdade

Dentro de um prédio da AWS, o seu servidor divide a máquina física com servidores de outras pessoas. Dois clientes podem usar o **mesmo** endereço, `10.0.0.5`, no mesmo prédio. Como as mensagens não se misturam?

**O que acontece com cada mensagem**

```fluxo
O seu programa manda um pacote para 10.0.0.9 | pacote é um pedaço de mensagem com remetente e destinatário
A placa do servidor físico para o pacote | ela sabe de qual rede ele saiu
Ela pergunta a um serviço de mapas onde mora o 10.0.0.9 **desta** rede | a resposta é outro servidor físico
Ela embrulha o pacote com a etiqueta da rede e o endereço físico | o cabo só vê o embrulho
O servidor de destino confere a etiqueta | se a rede for outra, joga fora
Ele abre o embrulho e entrega o pacote original
```

Essa técnica se chama **rede definida por software**. O desenho mora em programas, e não em cabos. Por isso criar uma rede leva segundos, e por isso truques que funcionam em rede de escritório, como fingir ser o computador do vizinho, não funcionam aqui: quem responde "onde mora o 10.0.0.9" é o serviço da AWS, e não os outros computadores.

## A rede que já vem pronta

Toda conta nova nasce com uma rede em cada região, a **VPC padrão**. Este comando mostra a dela. As respostas deste artigo vêm de um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack): na sua conta, os códigos serão outros.

```bash
aws ec2 describe-vpcs --query 'Vpcs[].{Rede:VpcId,Enderecos:CidrBlock,Padrao:IsDefault}' --output table
```

```text saída
------------------------------------------------------
|                    DescribeVpcs                    |
+----------------+---------+-------------------------+
|    Enderecos   | Padrao  |          Rede           |
+----------------+---------+-------------------------+
|  172.31.0.0/16 |  True   |  vpc-501915e2b36bdcae5  |
+----------------+---------+-------------------------+
```

Ela existe para o primeiro teste dar certo sem você saber nada de rede. Tudo que nasce nela ganha endereço público. Para um sistema de verdade, crie [a sua](/conceitos/passo-a-passo-vpc-com-3-azs).

## O que é diferente da rede do escritório

| | Rede do escritório | Rede na AWS |
| --- | --- | --- |
| Criar | Comprar aparelho, passar cabo | Um comando, segundos |
| Mudar o desenho | Um técnico no local | Outro comando, que pode morar no Git |
| Quem vê o tráfego dos outros | Quem está no mesmo cabo, às vezes | Ninguém. Cada placa só recebe o que é dela |
| Mensagem para todos da sala (*broadcast*) | Existe | Não existe |
| Se um aparelho queima | Você troca | A AWS troca |

## Quanto custa

A rede, as divisões, as tabelas de caminhos e os filtros são de graça. O que aparece na fatura é o que você pendura nela. Um exemplo pequeno, com preços de São Paulo em 1º de janeiro de 2027:

```text Conta do mês
NAT Gateway, ligado                                  730 horas  US$     67,89
NAT Gateway, tráfego                                     50 GB  US$      4,65
Endereço IPv4 público                              2.190 horas  US$     10,95
Application Load Balancer, ligado                    730 horas  US$     24,82
Saída para a internet, 300 GB menos os 100 livres       200 GB  US$     30,00
-----------------------------------------------------------------------------
Total do mês                                                    US$    138,31
```

Cada linha dessas tem o seu artigo. A maior surpresa de quem começa é a primeira: o [NAT Gateway](/conceitos/nat-gateway-na-aws) cobra por hora, mesmo parado.

## Quando você pode pular este assunto

Uma [função Lambda](/conceitos/aws-lambda) que fala com o DynamoDB, ou um site estático no S3 com CloudFront, não precisa de rede sua. A AWS cuida de tudo. A rede entra em cena quando há servidor, contêiner ou banco relacional.

> [!atencao] A rede protege uma parte
>
> Ela decide quem consegue **chegar**. Não decide quem pode **entrar**: senha, permissão e programa atualizado continuam necessários. Um formulário com defeito é atacado pela porta da frente, que precisa ficar aberta.
