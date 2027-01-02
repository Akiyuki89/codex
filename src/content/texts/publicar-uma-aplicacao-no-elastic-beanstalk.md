> [!definicao]
>
> O **Elastic Beanstalk** recebe o **código** da sua aplicação e monta em volta dele tudo que ela precisa para atender: servidores, [balanceador](/conceitos/application-load-balancer-alb), escala automática, registros. As peças ficam na **sua conta**, à vista. Ele é o montador, e não um lugar à parte.

> [!analogia] A casa mobiliada
>
> Alugar uma casa vazia exige comprar fogão, cama e cortina. Na mobiliada, você chega com a mala e dorme lá na mesma noite. A mobília é **de verdade**: dá para trocar o sofá de lugar. E quem paga a luz da geladeira que já estava ali é você.

```animacao
casa-mobiliada-aws
```

## O que ele entende por aplicação

```arvore
quitanda # a aplicação: um nome que junta tudo
├── versões # cada zip que você enviou, guardado no S3
│   ├── v1
│   └── v2
└── ambientes # cópias no ar, cada uma com os seus servidores
    ├── quitanda-teste # rodando a v2
    └── quitanda-prod # rodando a v1
```

Publicar é dizer a um **ambiente** qual **versão** ele deve rodar. Voltar atrás é apontar para a anterior.

## Preparar o código

Uma API de Node.js com três arquivos:

```js server.js
const http = require("node:http");
const porta = process.env.PORT || 3000;

http.createServer((pedido, resposta) => {
  if (pedido.url === "/saude") return resposta.end("ok");
  resposta.setHeader("content-type", "application/json");
  resposta.end(JSON.stringify({ cesta: "frutas da semana", itens: 7 }));
}).listen(porta, () => console.log("escutando na porta", porta));
```

```json package.json
{ "name": "quitanda", "version": "1.0.0", "scripts": { "start": "node server.js" } }
```

```text Procfile
web: node server.js
```

O `Procfile` diz qual comando liga o programa. O ponto delicado é a **porta**. Na máquina, um Nginx recebe o pedido e o repassa para o seu programa na porta que vem na variável `PORT`. Programa com a porta fixa em 3000 sobe perfeitamente, e o site responde **502**.

Antes de enviar, teste como o Beanstalk faria, mudando a porta por fora:

```bash
PORT=18241 node server.js &
curl -s localhost:18241/saude
curl -s localhost:18241/
```

```text saída
escutando na porta 18241
ok
{"cesta":"frutas da semana","itens":7}
```

## Empacotar

O zip leva os arquivos na **raiz**, e não dentro de uma pasta. É o erro mais comum da primeira tentativa.

```bash
git archive --format=zip HEAD -o quitanda-v1.zip
```

```text Confira o que há dentro
Procfile
package.json
server.js
```

Não mande a pasta `node_modules`: o Beanstalk roda a instalação na máquina.

## Criar

```bash criar.sh
aws s3 mb s3://quitanda-versoes >/dev/null
aws s3 cp quitanda-v1.zip s3://quitanda-versoes/ >/dev/null

aws elasticbeanstalk create-application --application-name quitanda \
  --query Application.ApplicationName --output text
aws elasticbeanstalk create-application-version \
  --application-name quitanda --version-label v1 \
  --source-bundle S3Bucket=quitanda-versoes,S3Key=quitanda-v1.zip
aws elasticbeanstalk create-environment \
  --application-name quitanda --environment-name quitanda-prod --version-label v1 \
  --solution-stack-name "64bit Amazon Linux 2023 v6.12.9 running Node.js 24" \
  --option-settings \
    Namespace=aws:autoscaling:launchconfiguration,OptionName=IamInstanceProfile,Value=quitanda-web \
    Namespace=aws:autoscaling:asg,OptionName=MinSize,Value=2 \
    Namespace=aws:elasticbeanstalk:environment:process:default,OptionName=HealthCheckPath,Value=/saude
```

É um roteiro para a sua conta: o emulador desta trilha não monta ambientes. O nome da plataforma muda a cada atualização, e a lista atual sai de `aws elasticbeanstalk list-available-solution-stacks`. Quem publica todo dia usa a ferramenta `eb`, que resume tudo em `eb create` e `eb deploy`.

A primeira criação leva alguns minutos. Repare no `HealthCheckPath`: o balanceador passa a perguntar em `/saude` se o programa está de pé.

## Quanto custa

O Beanstalk é gratuito. Com duas máquinas pequenas e um balanceador em São Paulo:

```text Conta do mês
EC2 t4g.small                       1.460 horas  US$     39,13
Disco EBS gp3                             20 GB  US$      3,04
Application Load Balancer, ligado     730 horas  US$     24,82
Application Load Balancer, uso     730 LCU-hora  US$      8,03
Endereço IPv4 público               2.920 horas  US$     14,60
--------------------------------------------------------------
Total do mês                                     US$     89,62
```

São preços de 1º de janeiro de 2027. Os quatro endereços IPv4 são dois das máquinas e dois do balanceador, um por zona. Para um ambiente de teste, escolha o tipo **instância única**: sem balanceador, uma máquina, menos da metade do preço.

## Modo Standard e modo Cluster

| | Standard | Cluster |
| --- | --- | --- |
| Onde roda | Instâncias EC2 só daquele ambiente | Um cluster [EKS](/conceitos/criar-um-cluster-no-eks) que o Beanstalk cria e cuida |
| O que você envia | Código, ou contêiner | Contêiner, ou código que vira contêiner |
| Ambientes dividem máquina | Não | Sim |
| Windows | Sim | Não |
| Bom para | Poucas aplicações | Muitas aplicações pequenas |

O modo Cluster chegou em 17 de setembro de 2026. Ele soma a taxa do EKS à conta, então não compensa para um site só.

## Quando dá errado

| Na tela | Onde olhar |
| --- | --- |
| `502 Bad Gateway` | Porta errada, ou o programa morreu ao ligar |
| Ambiente `Severe`, todas as máquinas fora | O caminho de saúde responde 404 ou pede login |
| `The instance profile aws-elasticbeanstalk-ec2-role … does not exist` | Falta criar o [papel da máquina](/conceitos/papeis-para-ec2-ecs-e-lambda). Conta nova não o tem |
| Arquivo enviado pelo cliente sumiu | O disco da máquina é descartável. Guarde no S3 |

Os registros da aplicação saem com `eb logs`, ou no console em **Logs**.

```ramos
É para mim?
Um site ou API comum, sem contêiner, e pouca gente para cuidar -> Sim
Já tenho uma imagem Docker -> Veja antes o ECS Express Mode
Quero que custe zero sem visitas -> Lambda
Preciso controlar cada detalhe da rede e da máquina -> EC2 com Terraform
```

> [!nao] Não guarde o banco dentro do ambiente
>
> O assistente oferece criar um RDS junto. Apagar o ambiente pode levar o banco com ele. Crie o [banco](/conceitos/criar-um-banco-gerenciado-no-rds) à parte e passe o endereço por variável.

> [!atencao] Não mexa por fora
>
> As peças estão na sua conta, e dá vontade de ajustar o Auto Scaling direto. A próxima atualização desfaz. Mude pela configuração do ambiente.
