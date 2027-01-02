> [!definicao]
>
> **AWS PrivateLink** deixa um serviço da sua VPC aparecer **dentro** da VPC de outra conta, com um endereço interno de lá. As redes continuam separadas. Só aquele serviço atravessa.

> [!analogia] O guichê na parede
>
> A quitanda e a farmácia dividem uma parede. A farmácia quer comprar frutas sem sair, e a Jandira não quer desconhecidos no estoque. Solução: um guichê na parede. Do lado da farmácia há um balcão. Ela pede, a fruta passa. Ninguém atravessa, e a quitanda nunca inicia conversa com o outro lado.

```animacao
guiche-na-parede-aws
```

## O problema de ligar redes inteiras

A quitanda criou uma API de estoque, e três parceiros querem usar. Ligar as redes por [peering](/conceitos/vpc-peering) daria a cada parceiro um caminho até **tudo**, seguro só pelos filtros. E dois deles usam a mesma faixa `10.0.0.0/16`, o que já impede o peering.

| | PrivateLink | Peering |
| --- | --- | --- |
| O que fica alcançável | Um serviço | A rede toda |
| Quem começa a conversa | Só quem consome | Os dois lados |
| Faixas de endereços iguais | Sem problema | Impossível |
| Mexe em rotas | Não | Sim, nos dois lados |
| Preço | Por hora e por GB | Só o tráfego |

## Como é por dentro

**Do parceiro à API da quitanda**

```fluxo
Programa do parceiro | VPC dele, 10.0.5.9
Placa do endpoint na sub-rede dele | 10.0.5.200
Rede da AWS
Network Load Balancer da quitanda | na VPC da quitanda
API de estoque | vê como origem o endereço do balanceador
```

A API enxerga o endereço do [NLB](/conceitos/network-load-balancer-nlb), e não o do parceiro. Para saber quem chamou, ligue o **Proxy Protocol v2** no target group, que acrescenta o identificador do endpoint, ou exija uma chave em cada pedido.

## Do lado de quem oferece

```bash
SERVICO=$(aws ec2 create-vpc-endpoint-service-configuration --acceptance-required \
  --network-load-balancer-arns $NLB --query ServiceConfiguration.ServiceId --output text)

aws ec2 modify-vpc-endpoint-service-permissions --service-id $SERVICO \
  --add-allowed-principals arn:aws:iam::210987654321:root > /dev/null

aws ec2 describe-vpc-endpoint-service-configurations --service-ids $SERVICO \
  --query 'ServiceConfigurations[0].{Nome:ServiceName,PrecisaAceitar:AcceptanceRequired,Estado:ServiceState}'
aws ec2 describe-vpc-endpoint-service-permissions --service-id $SERVICO --query 'AllowedPrincipals[].Principal'
```

```json
{
    "Nome": "com.amazonaws.vpce.sa-east-1.vpce-svc-383bdfd7",
    "PrecisaAceitar": true,
    "Estado": "Available"
}
[
    "arn:aws:iam::210987654321:root"
]
```

São duas portas em série. A **permissão** diz quais contas podem achar o serviço. O **aceite** faz cada pedido esperar o seu sim. Passe o `Nome` ao parceiro; é só disso que ele precisa.

## Do lado de quem consome

O parceiro cria um [interface endpoint](/conceitos/interface-endpoints-na-aws) comum, com o nome que recebeu no lugar do nome de um serviço da AWS:

```bash
aws ec2 create-vpc-endpoint --vpc-endpoint-type Interface --vpc-id vpc-do-parceiro \
  --service-name com.amazonaws.vpce.sa-east-1.vpce-svc-0123 \
  --subnet-ids subnet-do-parceiro --security-group-ids sg-do-parceiro
```

O endpoint fica em `pendingAcceptance`. Você aceita com `accept-vpc-endpoint-connections`, e ele passa a `available`.

Para o parceiro chamar `estoque.quitanda.com.br` em vez do nome comprido da AWS, registre um **nome privado** no serviço e prove que o domínio é seu com um registro TXT.

## Sem balanceador: endpoints de recurso

Desde o fim de 2024 dá para compartilhar um recurso direto, como um banco do RDS, por um **resource endpoint**, sem NLB na frente. Ele usa as peças do [VPC Lattice](/conceitos/amazon-vpc-lattice) e serve para dar a um parceiro acesso a **um** banco, e a mais nada.

## Quanto custa

| Quem | Paga |
| --- | --- |
| Quem consome | US$ 0,021 por hora por zona, mais US$ 0,01 por GB |
| Quem oferece | O NLB |
| Quem oferece a outra região | US$ 0,05 por hora por região remota |

```text Conta do mês
Parceiro, endpoint em 2 zonas  1.460 horas  US$     30,66
Parceiro, 50 GB                      50 GB  US$      0,50
Quitanda, NLB ligado             730 horas  US$     24,82
---------------------------------------------------------
Total do mês                                US$     55,98
```

Preços de São Paulo em 1º de janeiro de 2027. Vinte parceiros são vinte endpoints, cada um na conta de quem consome.

```ramos
Como oferecer um serviço a outra conta?
Um serviço, para muitos clientes que não conheço bem -> PrivateLink
Muitos serviços entre times da mesma empresa -> VPC Lattice
Duas redes minhas, com conversa nos dois sentidos -> Peering
Uma API na internet, com chave e limite de uso -> API Gateway
```

> [!nao] As zonas precisam combinar
>
> O consumidor só pode criar placas nas zonas onde o seu NLB está. E `sa-east-1a` da sua conta pode não ser a `sa-east-1a` da dele. Combinem pelo identificador da zona, como `sae1-az1`.

> [!atencao] Quem chega não é quem você pensa
>
> Como o NLB esconde a origem, as regras por endereço do parceiro não funcionam do seu lado. Trate o PrivateLink como um cano, e não como prova de identidade: a API continua precisando conferir quem chama.
