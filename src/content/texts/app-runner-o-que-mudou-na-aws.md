> [!definicao]
>
> O **App Runner** era o jeito mais curto de pôr um contêiner no ar: a imagem ou o repositório, e saía um endereço HTTPS. A AWS **fechou o serviço para clientes novos**. Ele não foi desligado. Quem já usa continua, inclusive criando serviços. Mas a documentação avisa que não virão recursos novos, e indica o [ECS Express Mode](/conceitos/ecs-express-mode-do-conteiner-ao-endereco).

> [!analogia] A linha de ônibus encerrada
>
> A linha 40 não vende mais passe novo. Quem tem passe **continua viajando**, e a empresa ainda troca os pneus. Só não virão ônibus novos, nem paradas novas. O cartaz no ponto indica a linha 52. Dá para seguir na 40 por um tempo. Só não é hora de comprar uma casa por causa dela.

```animacao
linha-encerrada-aws
```

## Em que caso você está

```ramos
Qual é a sua situação?
Vou começar agora -> Não há escolha. Use o Express Mode, ou a Lambda
Tenho um serviço que funciona -> Sem pressa. Planeje para este ano
Preciso de algo que ele não tem -> Mude agora. Não virá
Achei um tutorial que o recomenda -> O tutorial é antigo
Estou em São Paulo -> Ele nunca chegou aqui
```

A última linha vem da tabela pública de preços, conferida em 1º de janeiro de 2027: onze regiões, e São Paulo não está entre elas.

## O que muda no lugar novo

| | App Runner | ECS Express Mode |
| --- | --- | --- |
| Você entrega | Imagem ou repositório de código | **Só imagem** |
| Onde ficam as peças | Escondidas, na conta da AWS | Na sua conta, à vista |
| Escala por | Pedidos simultâneos | CPU, por padrão |
| Sem ninguém usando | Paga só a **memória** | Paga a tarefa inteira e o balanceador |
| Publicação | Troca automática | Canário, com volta por alarme |
| Crescer além | Recomeçar em outro serviço | Ajustar as peças que já existem |
| São Paulo | Não | Sim, como toda região com Fargate |

## A conta do sistema quieto

O App Runner foi pensado para serviços que passam o dia esperando. A comparação, com os preços públicos da **Virgínia**, porque São Paulo nunca teve o primeiro:

```py parado.py
H = 730
ativo = 0.03                                       # 3% do tempo atendendo alguém
runner = H * (2 * 0.007 + 1 * 0.064 * ativo)       # 1 vCPU, 2 GB
alb = H * (0.0225 + 2 * 0.005)                     # balanceador e dois IPs
grande = H * (1 * 0.03238 + 2 * 0.00356 + 0.005)   # mesma tarefa, em ARM, e um IP
pequena = H * (0.25 * 0.03238 + 0.5 * 0.00356 + 0.005)
print(f"App Runner, 1 vCPU e 2 GB:           {runner:6.2f}")
print(f"Express, mesma tarefa:               {grande + alb:6.2f}")
print(f"Express, tarefa de 0,25 vCPU:        {pequena + alb:6.2f}")
print(f"Express, 5 serviços pequenos, cada:  {pequena + alb / 5:6.2f}")
```

```text Dólares por mês, sem contar o tráfego
App Runner, 1 vCPU e 2 GB:            11.62
Express, mesma tarefa:                56.21
Express, tarefa de 0,25 vCPU:         34.58
Express, 5 serviços pequenos, cada:   15.60
```

Para **um** serviço quieto, a mudança sai mais cara. Duas saídas: juntar vários serviços no mesmo balanceador, que o Express divide sozinho entre até 25, ou usar uma [Lambda com endereço próprio](/conceitos/url-de-funcao-e-resposta-em-streaming-na-lambda), que parada não custa nada e também aceita imagem de contêiner.

## Mudar com o site aberto

**As duas casas ao mesmo tempo**

```fluxo
Anotar | imagem, porta, variáveis, papéis, domínio
Criar | o serviço no Express, com a mesma imagem
Testar | pelo endereço on.aws
Domínio | nome na regra do balanceador, certificado no listener
Peso no DNS | 10%, 25%, 50%, 100%
Esperar | um ou dois dias com o antigo ligado
Apagar | o serviço do App Runner
```

O peso no DNS exige um **domínio próprio**. Quem distribuiu o endereço `awsapprunner.com` aos clientes não tem como dividir: o endereço novo é outro, e cada um precisa trocar.

No [Route 53](/conceitos/amazon-route-53), são dois registros com o mesmo nome e pesos diferentes:

```json pesos.json
{
  "Changes": [
    {
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "app.quitanda.example", "Type": "CNAME", "TTL": 60,
        "SetIdentifier": "app-runner", "Weight": 90,
        "ResourceRecords": [{ "Value": "antigo.us-east-1.awsapprunner.com" }]
      }
    },
    {
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "app.quitanda.example", "Type": "CNAME", "TTL": 60,
        "SetIdentifier": "express", "Weight": 10,
        "ResourceRecords": [{ "Value": "ecs-express-1234.us-east-1.elb.amazonaws.com" }]
      }
    }
  ]
}
```

```bash virar.sh
ZONA=$(aws route53 create-hosted-zone --name quitanda.example --caller-reference mudanca \
  --query HostedZone.Id --output text)
mostrar() {
  aws route53 list-resource-record-sets --hosted-zone-id $ZONA \
    --query 'ResourceRecordSets[?Weight!=`null`].[SetIdentifier,Weight]' --output text | tr '\n' ' '; echo
}
aws route53 change-resource-record-sets --hosted-zone-id $ZONA --change-batch file://pesos.json >/dev/null
mostrar
sed 's/"Weight": 90/"Weight": 0/; s/"Weight": 10/"Weight": 100/' pesos.json > tudo.json
aws route53 change-resource-record-sets --hosted-zone-id $ZONA --change-batch file://tudo.json >/dev/null
mostrar
```

```text Começo e fim, em um emulador
app-runner	90 express	10 
app-runner	0 express	100 
```

Voltar atrás é devolver os pesos. O `TTL` de 60 segundos diz por quanto tempo a resposta antiga fica guardada, e alguns programas guardam por mais. Por isso o antigo fica ligado mais um ou dois dias.

## Quem publicava a partir do código

O App Runner montava a imagem sozinho a partir do GitHub. O Express não monta. Você acrescenta uma etapa: um [Dockerfile](/conceitos/boas-praticas-de-dockerfile) e uma esteira que envia ao ECR e publica.

```yaml publicar.yml
name: publicar
on:
  push:
    branches: [main]
permissions:
  id-token: write
  contents: read
jobs:
  publicar:
    runs-on: ubuntu-24.04-arm
    steps:
      - uses: actions/checkout@v6
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::123456789012:role/quitanda-github
          aws-region: us-east-1
      - uses: aws-actions/amazon-ecr-login@v2
      - run: |
          IMAGEM=123456789012.dkr.ecr.us-east-1.amazonaws.com/quitanda/app:${{ github.sha }}
          docker build -t "$IMAGEM" . && docker push "$IMAGEM"
          aws ecs update-express-gateway-service \
            --service-arn arn:aws:ecs:us-east-1:123456789012:service/default/quitanda-app \
            --primary-container "{\"image\":\"$IMAGEM\",\"containerPort\":8080}"
```

O acesso é por [papel, sem chave guardada](/conceitos/oidc-acesso-sem-chave-para-o-github-actions-na-aws). Confira as versões das ações no dia. Esta esteira não foi executada.

## Diferenças que aparecem depois

| Sintoma na casa nova | Motivo |
| --- | --- |
| O serviço não escala com muitos pedidos lentos | O alvo é CPU, e eles só esperam. Mude a métrica da escala |
| A tarefa não liga | Porta ou caminho de saúde. O padrão é 80 e `/` |
| O programa vê o IP do balanceador | O do cliente vem em `X-Forwarded-For` |
| Fatura com itens novos | Balanceador e IPs agora aparecem com nome |

> [!nao] Como ler avisos assim
>
> A AWS usa termos diferentes. **Fechado a novos clientes** quer dizer que o seu continua. **Fim do suporte** traz uma data em que para. A página do serviço e o *Health Dashboard* da conta dizem qual é o caso.

> [!atencao] Não espere a data
>
> Ainda não há data de desligamento anunciada na documentação conferida para esta página. Mudar com calma, uma tarde por serviço, custa menos do que mudar com prazo. Comece pelo menos importante.
