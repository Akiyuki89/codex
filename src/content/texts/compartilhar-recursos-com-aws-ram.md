> [!definicao]
>
> O **AWS RAM** (*Resource Access Manager*) **empresta** recursos de uma conta a outras. Quem recebe enxerga e usa como se fosse seu, mas não pode mudar nem apagar. O caso clássico é a **sub-rede**: a equipe de redes cuida de uma VPC só, e dez contas põem servidores dentro dela.

> [!analogia] A vaga no estacionamento do vizinho
>
> O prédio tem garagem, e a quitanda não. O síndico **cede três vagas**. Os caminhões param lá todos os dias. O portão, a luz e a pintura continuam sendo do prédio. A quitanda estaciona, e não derruba parede.

```animacao
vagas-emprestadas-aws
```

## O que dá para emprestar

| Recurso | Para quê |
| --- | --- |
| Sub-rede da VPC | Uma rede para várias contas |
| [Transit Gateway](/conceitos/aws-transit-gateway) | Ligar as VPCs de todas as contas |
| Regra do Route 53 Resolver | Resolver os nomes internos da empresa |
| Autoridade do [Private CA](/conceitos/certificados-privados-e-mtls-na-aws) | Uma CA paga por todos |
| Faixa de endereços do IPAM | Cada conta pega um pedaço que não se repete |
| Cluster do Aurora | Clonar o banco em outra conta |
| Parâmetro avançado do [Parameter Store](/conceitos/parameter-store-na-aws) | Configuração comum |

Bucket, fila e chave do KMS **não** entram aqui. Eles têm a própria [política de recurso](/conceitos/politicas-de-identidade-e-de-recurso-na-aws).

## Emprestar uma sub-rede

O primeiro comando é dado uma vez, na conta de gestão. Ele permite emprestar dentro da organização **sem convite**:

```bash
aws ram enable-sharing-with-aws-organization --output text
aws ram create-resource-share --name rede-das-cargas \
  --resource-arns $(cat a.txt) $(cat b.txt) \
  --principals $(cat ou.txt) --no-allow-external-principals \
  --query 'resourceShare.[name,status,allowExternalPrincipals]' --output text
aws ram get-resource-share-associations --association-type RESOURCE \
  --query 'length(resourceShareAssociations)'
```

```text saída
True
rede-das-cargas	ACTIVE	False
2
```

Os dois arquivos de texto guardam os ARNs das sub-redes, e o terceiro, o da OU `Cargas`. Emprestar para a **OU**, e não para a conta, faz a conta que nascer amanhã já receber a rede.

`--no-allow-external-principals` impede que alguém acrescente uma conta de fora da empresa. Deixe sempre.

## Quem faz o quê na rede emprestada

| Ação | Conta dona | Conta que recebe |
| --- | --- | --- |
| Criar EC2, RDS, Lambda na sub-rede | Sim | **Sim** |
| Criar o próprio security group na VPC | Sim | **Sim** |
| Mudar rotas, NAT, sub-rede | Sim | Não |
| Ver os recursos da outra | Não | Não |
| Pagar pela máquina | Não | Quem criou |
| Pagar pelo NAT Gateway | **Sim** | Não |

A última linha gera a conversa do fim do mês: a conta de rede paga o tráfego de todo mundo. [VPC Flow Logs](/conceitos/vpc-flow-logs) ajudam a repartir.

## Sub-rede emprestada ou Transit Gateway

```ramos
Como dividir a rede?
Poucas contas, mesma região, mesma confiança -> Sub-redes emprestadas. Sem custo por conexão
Muitas VPCs, equipes com a própria rede -> Transit Gateway, emprestado pelo RAM
Só um serviço precisa ser acessado -> PrivateLink, sem ligar as redes
```

Emprestar sub-redes economiza um NAT Gateway e um conjunto de [endpoints](/conceitos/interface-endpoints-na-aws) **por conta**. Em dez contas, isso aparece na fatura.

## O erro comum

Da conta que recebeu, o console mostra a VPC, e a criação do balanceador falha com uma mensagem sobre sub-rede. Duas causas explicam quase tudo:

- **Foram emprestadas sub-redes de uma zona só.** O balanceador precisa de duas.
- **O nome não veio junto.** Etiquetas não são emprestadas. A sub-rede aparece só como `subnet-0a1b…`, e alguém escolheu a pública no lugar da privada. Combine uma lista, ou publique os códigos no Parameter Store.

E uma pegadinha: o nome da zona (`sa-east-1a`) pode apontar para prédios diferentes em contas antigas. Entre contas, compare o **código** da zona (`sae1-az1`), como explica o artigo sobre [zonas](/conceitos/zonas-de-disponibilidade-na-aws).

> [!nao] Fora da organização
>
> Dá para emprestar a uma conta de outra empresa. Ela recebe um convite e precisa aceitar. Nem todo recurso permite: sub-rede, por exemplo, só dentro da mesma organização.

> [!atencao] Desfazer
>
> Tirar o empréstimo não apaga o que a outra conta criou. As máquinas continuam lá, rodando em uma sub-rede que o dono delas não enxerga mais. Combine a mudança **antes**.
