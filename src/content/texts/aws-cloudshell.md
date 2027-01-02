> [!definicao]
>
> O **AWS CloudShell** é um terminal Linux que abre **dentro do navegador**, no próprio console da AWS. Ele já vem com a AWS CLI e já está logado como você. Serve para rodar um comando agora, de qualquer computador.

> [!analogia] O computador da biblioteca
>
> A biblioteca tem um computador ligado na mesa. Você senta, usa e vai embora. Os programas já estão lá. O que você largou na tela **some** quando a sessão fecha. Cada leitor tem uma gaveta pequena com chave, e o que ficou na gaveta estará lá na próxima visita.

```animacao
computador-da-biblioteca-aws
```

## Abrir

Entre no console, escolha a **região** no alto da tela e clique no ícone de terminal, um quadrado com `>_`. Em alguns segundos aparece o sinal de digitar. Não há login, chave nem arquivo de configuração.

```bash
aws sts get-caller-identity --query Account --output text
aws sqs list-queues --query 'length(QueueUrls || `[]`)'
```

```text saída
123456789012
0
```

(Aqui a resposta vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). No CloudShell, sai o número da sua conta.)

## O que já vem instalado

```arvore
CloudShell
├── aws # a AWS CLI
├── cdk-e-sam # ferramentas de infraestrutura
├── python3-e-node # com os SDKs da AWS
├── docker # para montar e enviar imagens
├── kubectl # para falar com o EKS
├── psql # cliente do PostgreSQL
├── git-jq-make # utilidades
└── bash-zsh-pwsh # três terminais à escolha
```

A máquina tem **1 vCPU e 2 GB** de memória. Dá para montar uma imagem pequena. Compilar um projeto grande, não.

## O que fica e o que some

```ramos
Onde você gravou?
Na pasta pessoal, /home/cloudshell-user -> fica, até 1 GB por região, por 120 dias sem uso
Em qualquer outro lugar, como /tmp -> some quando a sessão fecha
Instalou com sudo dnf install -> some, porque o programa vai para fora da pasta pessoal
Abriu em outra região -> a gaveta é outra, e começa vazia
```

Quem troca de região e "perde" os arquivos costuma estar na gaveta errada. Volte a região no alto da tela.

Para um programa que você quer sempre, instale dentro da pasta pessoal e ponha no caminho:

```bash trecho
mkdir -p ~/bin && mv ferramenta ~/bin/
echo 'export PATH=$HOME/bin:$PATH' >> ~/.bashrc
```

## Os limites

| Limite | Valor |
|---|---|
| Sem tocar no teclado ou no mouse | fecha em 20 a 30 minutos |
| Sessão contínua | fecha perto de 12 horas |
| Terminais ao mesmo tempo | 10 por região, na conta |
| Pasta pessoal | 1 GB por região |
| Tempo total no mês | há uma cota por região; dá para pedir aumento |

Um programa rodando **não** conta como uso. Uma cópia de duas horas é cortada se você sair para almoçar. Trabalho demorado vai para o [Fargate](/conceitos/containers-sem-servidor-aws-fargate) ou para uma instância.

Da internet, ninguém alcança o CloudShell: ele sai, e não recebe. Não dá para subir um site nele.

## Dentro da sua rede

O terminal comum está fora da sua [VPC](/conceitos/o-que-e-uma-vpc) e não enxerga o banco privado. Existe um segundo tipo, o **ambiente de VPC**: você escolhe a rede, a sub-rede e até 5 grupos de segurança. Aí o `psql` alcança o banco.

Esse tipo tem regras próprias:

- São no máximo **2** por identidade.
- A pasta pessoal é apagada no fim. Nada fica.
- O menu de enviar e baixar arquivos não funciona.
- Ele só chega à internet se a sub-rede for privada e tiver NAT.

## Quanto custa

O terminal não é cobrado. Você paga pelo que criar com ele e pelos dados que atravessarem redes, como em qualquer outro lugar.

## Quem pode abrir

A política pronta `AWSCloudShellFullAccess` libera tudo. Como ele tem saída para a internet, também é um caminho para **dados saírem** da empresa. Dá para liberar o terminal e negar só o envio e a retirada de arquivos pelo menu:

```json negar-arquivos.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "Action": ["cloudshell:GetFileDownloadUrls", "cloudshell:GetFileUploadUrls"],
    "Resource": "*"
  }]
}
```

Isso fecha o menu. Um `curl` ainda sai. Em conta com dado sensível, a decisão é não liberar o CloudShell comum e oferecer só o de VPC.

## Quando não usar

- **No dia a dia de programação**: instale a [CLI](/conceitos/instalar-e-entrar-com-sso-na-aws-cli) no computador. O **Cloud9**, antigo editor da AWS no navegador, está fechado para clientes novos desde julho de 2024.
- **Para entrar em um servidor**: use o [Session Manager](/conceitos/session-manager-no-systems-manager).
- **Para rotina que se repete**: um agendamento não depende de você com a aba aberta.

> [!atencao] O CloudShell aberto na conta errada
>
> Ele usa a conta e o papel da aba **em que foi aberto**. Com duas abas do console, uma de teste e outra de produção, os terminais são idênticos. Rode `aws sts get-caller-identity` antes do primeiro comando que escreve.
