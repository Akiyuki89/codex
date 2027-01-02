> [!definicao]
>
> A **Solutions Architect Associate** é a certificação técnica mais conhecida da AWS: 65 questões, 130 minutos, com versão em português. Ela conta o caso de uma empresa e pergunta qual desenho atende melhor. O difícil é que duas ou três respostas **funcionam**.

> [!analogia] O presente certo
>
> "Um presente para uma criança de cinco anos, que caiba na mala, por até cinquenta reais." Uma bicicleta é ótimo presente, e não cabe. Um livro de duzentas páginas cabe, e ela não lê. Quem acerta é quem **anotou as três condições** antes de olhar a vitrine.

```animacao
presente-certo-aws
```

## Os quatro assuntos

| Assunto | Peso | O coração dele |
|---|---|---|
| Arquiteturas seguras | 30% | IAM, VPC, criptografia |
| Arquiteturas resistentes | 26% | várias zonas, filas, cópias |
| Alto desempenho | 24% | escolher disco, banco e cache |
| Custo otimizado | 20% | modelos de compra, classes do S3 |

## A palavra que decide

Procure no enunciado a expressão que elimina opções:

| A frase diz | Puxe para |
|---|---|
| "com o menor esforço de operação" | serviço gerenciado ou sem servidor |
| "com o menor custo" | S3 mais frio, Spot, menos peças |
| "pode ser interrompido" | Spot |
| "precisa da ordem exata" | fila FIFO, ou Kinesis por chave |
| "vários servidores leem os mesmos arquivos" | EFS |
| "sem passar pela internet" | endpoint da VPC |
| "milhões de leituras, resposta em milésimos" | DynamoDB, ou cache na frente |
| "consultas SQL em arquivos, de vez em quando" | Athena |
| "não pode perder nenhum pedido" | SQS no meio |
| "funcionários de outra empresa", "login corporativo" | papel e federação, e não usuário do IAM |

## O que estudar, em ordem

**Oito semanas, uma hora por dia**

```fluxo
Semanas 1 e 2 | IAM e VPC, com a mão na massa
Semana 3 | EC2, Auto Scaling e balanceadores
Semana 4 | S3, EBS e EFS
Semana 5 | RDS, Aurora, DynamoDB e cache
Semana 6 | Lambda, filas, eventos e contêineres
Semana 7 | disponibilidade, recuperação e custo
Semana 8 | simulados, e voltar aos erros
```

Oito semanas é uma referência para quem já trabalha com tecnologia. Cada pessoa tem um ritmo.

## As dúvidas que mais derrubam

- **Grupo de segurança e NACL**: um lembra da conversa e só permite; a outra não lembra e também nega. [Detalhes](/conceitos/security-groups-e-network-acls-na-aws).
- **Multi-AZ e réplica de leitura**: um é para sobreviver; a outra, para ler mais. [Detalhes](/conceitos/multi-az-e-replicas-de-leitura-no-rds).
- **NAT Gateway e Internet Gateway**: um deixa só sair; o outro, sair e entrar.
- **Política do balde e política da pessoa**: dentro da mesma conta, uma delas basta, se nada negar; entre contas, precisam das duas.
- **CloudFront e Global Accelerator**: cache de HTTP, ou caminho rápido com endereço fixo.
- **Kinesis e SQS**: vários leem a mesma coisa, ou cada mensagem é de um só.

## Duas questões de treino

**1.** Um estúdio gera vídeos de madrugada. Cada trabalho dura 20 minutos, guarda o progresso no S3 e pode recomeçar de onde parou. A equipe quer o **menor custo**.

- **A.** Instâncias sob demanda em um grupo de Auto Scaling
- **B.** Instâncias Spot em um grupo de Auto Scaling, lendo de uma fila SQS
- **C.** Instâncias reservadas por três anos
- **D.** Lambda com a memória máxima

> [!resposta] Resposta: B
> As palavras são "pode recomeçar" e "menor custo": é o caso do Spot. A fila garante que o trabalho interrompido volte. A letra A custa mais. A C paga o dia inteiro por algo que roda de madrugada. A D funcionaria em alguns casos, com o tempo perto do limite, e não é a mais barata para processar vídeo.

**2.** Um sistema em sub-redes privadas grava muitos arquivos no S3. A conta do NAT Gateway está alta. Como reduzir, com a menor mudança?

- **A.** Trocar o NAT Gateway por uma instância NAT
- **B.** Mover o sistema para uma sub-rede pública
- **C.** Criar um *gateway endpoint* do S3
- **D.** Criar uma conexão VPN

> [!resposta] Resposta: C
> O gateway endpoint leva o tráfego ao S3 por dentro da rede da AWS, sem cobrança. O trabalho é criar e ligar à tabela de rotas. A letra A troca custo por manutenção. A B expõe o sistema. A D não tem relação com o S3.

## Está pronto quando

- você acerta perto de 80% em simulados que **nunca viu**;
- sabe dizer por que cada opção errada está errada;
- já criou, à mão, uma VPC com sub-redes públicas e privadas.

> [!atencao] Responder com o que você usa no trabalho
>
> A prova quer a melhor resposta **para o enunciado**, e não a da sua empresa. Se o texto diz "menor esforço de operação", o Kubernetes que você domina está errado. Leia a última frase da questão primeiro: é nela que está o critério.
