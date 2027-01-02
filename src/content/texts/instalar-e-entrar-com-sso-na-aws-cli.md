> [!definicao]
>
> A **AWS CLI** é um programa de terminal. Você escreve uma ordem, ela vira um pedido para a AWS, e a resposta aparece na tela. Tudo o que o console faz com cliques também pode ser pedido assim. CLI quer dizer *command line interface*, a conversa por linha de comando.

> [!analogia] O cartão do quarto
>
> No hotel, você mostra o documento **uma vez**, na recepção. Recebe um cartão que abre o seu quarto até o meio-dia de domingo. Perdeu? Domingo ele morre sozinho. Ninguém entrega a você uma cópia da chave-mestra do prédio para levar para casa.

```animacao
cartao-do-quarto-aws
```

## Por que usar o terminal

A Jandira criou uma fila pelo console. Foram nove telas. No mês seguinte, precisou de outra igual, e esqueceu uma opção. Com um comando, a segunda fila sai **igual** à primeira, porque o texto é o mesmo. O texto também pode ser guardado, revisado por outra pessoa e repetido em outra conta.

## Instalar

| Sistema | O que fazer |
|---|---|
| Windows | baixar e abrir `https://awscli.amazonaws.com/AWSCLIV2.msi` |
| macOS | baixar e abrir `https://awscli.amazonaws.com/AWSCLIV2.pkg` |
| Linux | `curl -fsSL https://awscli.amazonaws.com/v2/install.sh \| bash` |
| Nenhum, só testar | abrir o [CloudShell](/conceitos/aws-cloudshell) no navegador |

O instalador do Linux serve para Intel e ARM e instala só para o seu usuário. Fuja do pacote `awscli` de repositório de terceiros: pode vir a versão 1, antiga, com encerramento já anunciado.

Feche o terminal, abra de novo e confira:

```bash
aws --version | cut -d' ' -f1,2
```

```text saída
aws-cli/2.44.11 Python/3.14.11
```

O número precisa ser **2.32 ou maior** para o `aws login` existir. Para atualizar, repita a instalação. Se aparecer `command not found`, o terminal é antigo: ele leu a lista de pastas antes da instalação. Abra outro.

## Entrar

```ramos
Como você entra no console?
Pelo portal da empresa ou Identity Center -> aws configure sso na primeira vez, aws sso login nos outros dias
Com usuário do IAM, root ou login federado -> aws login
Não sei -> olhe o endereço do portal. Se termina em awsapps.com/start, é o Identity Center
```

Nos dois casos acontece a mesma coisa:

**Da senha até o comando**

```fluxo
Terminal | você digita o comando de entrada
Navegador | abre sozinho, pede senha e segunda etapa
Você | confirma que foi você quem pediu
Terminal | recebe uma credencial temporária
Comandos | usam a credencial, que se renova enquanto a sessão durar
```

No `aws login`, a sessão vale por até **12 horas**. No `aws sso login`, quem administra o Identity Center escolhe o prazo. O arquivo de configuração, com uma sessão e vários perfis, está em [Identity Center na AWS CLI](/conceitos/identity-center-na-aws-cli).

O `aws configure sso` pergunta poucas coisas. As respostas vêm de quem administra a conta:

```text trecho: as perguntas e um exemplo de resposta
SSO session name (Recommended): quitanda
SSO start URL [None]: https://d-1234567890.awsapps.com/start
SSO region [None]: sa-east-1
SSO registration scopes [None]: sso:account:access
```

## O primeiro comando

```bash
aws sts get-caller-identity --query Account --output text
```

```text saída
123456789012
```

Essa é a **conta** em que o terminal está. Confira antes de criar ou apagar qualquer coisa. (A resposta vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack); na sua tela aparece o número da sua conta.)

## Ler um comando

Todo comando tem a mesma ordem. Quem entende um, lê os outros milhares:

```arvore
aws # o programa
├── sqs # o serviço
├── create-queue # a ação
├── --queue-name=quitanda-recibos # o que a ação precisa saber
├── --region=sa-east-1 # onde
├── --query=QueueUrl # que pedaço da resposta mostrar
└── --output=text # em que formato
```

O nome da ação é o mesmo da API. `CreateQueue` na documentação vira `create-queue` no terminal. Uma ajuda escrita acompanha cada um: `aws sqs create-queue help`.

Os formatos de resposta são `json`, `table` (para ler), `text` (para outro programa), `yaml` e `off` (silêncio). O `json` é o padrão.

## Ver o pedido errado

```bash
aws sqs create-queue --nome quitanda-recibos
```

```text saída

aws: [ERROR]: An error occurred (ParamValidation): the following arguments are required: --queue-name

usage: aws [options] <command> <subcommand> [<subcommand> ...] [parameters]
To see help text, you can run:

  aws help
  aws <command> help
  aws <command> <subcommand> help
```

A CLI confere o comando **antes** de falar com a AWS. Esse erro não custou nada e não mexeu em nada.

## Quanto custa

A CLI é de graça. O que você cria com ela é cobrado como sempre. Alguns serviços cobram por pedido, e um laço de mil listagens no S3 são mil pedidos.

## Em servidor, não entre

Este artigo é para **gente**. Um programa que roda no EC2, no ECS ou na Lambda usa o [papel](/conceitos/papeis-para-ec2-ecs-e-lambda) da máquina. Ninguém faz login nele. Em um servidor remoto sem navegador, `aws login --remote` mostra um endereço para você abrir em outro aparelho.

> [!atencao] A chave do tutorial antigo
>
> Muito vídeo manda criar uma chave de acesso e colar em `aws configure`. Ela não vence, fica em um arquivo de texto e vai junto na cópia de segurança do computador. Se você já fez isso, apague do arquivo `~/.aws/credentials` **e** desative a chave no IAM.
