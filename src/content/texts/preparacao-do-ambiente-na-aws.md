> [!definicao]
>
> **Infraestrutura como código** é descrever filas, tabelas e servidores em arquivos de texto, e deixar um programa criar tudo. Antes do primeiro arquivo, há uma arrumação: ferramentas na versão certa, uma conta para errar à vontade e um lugar para guardar o que já foi criado.

> [!analogia] A bancada arrumada
>
> Antes de acender o fogo, a cozinheira separa a cebola picada, o sal, a panela e o pano. Parece perda de tempo. No meio da fritura, com o óleo quente, **não dá** para sair procurando o sal. Quem arruma a bancada cozinha sem correr.

```animacao
bancada-arrumada-aws
```

## Por que não clicar

| Clicando no console | Com arquivo |
|---|---|
| ninguém sabe quem mudou | o Git diz quem, quando e por quê |
| o ambiente de teste é "parecido" | é o mesmo arquivo com outro valor |
| refazer leva um dia | um comando |
| revisar é olhar por cima do ombro | revisa-se antes de aplicar |
| apagar esquece pedaços, e eles cobram | apaga-se tudo junto |

O console continua ótimo para **olhar** e aprender. Para criar o que vai ficar, use arquivo.

## Escolher a ferramenta

```ramos
Quem vai descrever a infraestrutura?
Equipe que programa em TypeScript ou Python, só AWS -> CDK
Aplicação feita de funções Lambda -> SAM
Várias nuvens, ou equipe que já usa -> Terraform
Quer o básico, sem instalar nada, só AWS -> CloudFormation
```

CDK e SAM geram [CloudFormation](/conceitos/aws-cloudformation). Entender o CloudFormation ajuda nos três. A comparação longa está em [Terraform ou CDK](/conceitos/terraform-ou-cdk).

## As ferramentas

| Ferramenta | Para quê | Instalação |
|---|---|---|
| AWS CLI 2.32 ou mais nova | entrar e conferir | [instalador oficial](/conceitos/instalar-e-entrar-com-sso-na-aws-cli) |
| Node.js 22 ou 24 | CDK, em **qualquer** linguagem | site do Node |
| CDK | escrever em linguagem comum | `npm install --save-dev aws-cdk` |
| SAM CLI | funções Lambda | instalador oficial |
| Terraform | descrever em HCL | site da HashiCorp |
| cfn-lint | achar erro antes de enviar | `pip install cfn-lint` |
| Docker | empacotar funções e imagens | opcional no começo |

Você não precisa de todas. Uma conferência no início de cada projeto responde "na minha máquina funciona" antes da pergunta:

```bash confere.sh
falta=0
olha(){ v=$("$@" 2>/dev/null | head -1) && [ -n "$v" ] && printf 'ok     %-10s %s\n' "$1" "$v" || { printf 'FALTA  %s\n' "$1"; falta=1; }; }

olha node --version
olha cdk --version
olha terraform version
olha cfn-lint --version
olha pulumi version

conta=$(aws sts get-caller-identity --query Account --output text)
[ "$conta" = 123456789012 ] && echo "ok     conta de testes, $conta" || { echo "CONTA ERRADA: $conta"; falta=1; }
[ -n "${AWS_REGION:-}" ] && echo "ok     região $AWS_REGION" || { echo "FALTA  AWS_REGION"; falta=1; }
exit $falta
```

```text saída de bash confere.sh
ok     node       v26.13.0
ok     cdk        2.1153.0 (build ab9e0bd)
ok     terraform  Terraform v1.14.9
ok     cfn-lint   cfn-lint 1.64.0
FALTA  pulumi
ok     conta de testes, 123456789012
ok     região sa-east-1
```

O roteiro saiu com erro de propósito: pediu uma ferramenta que esta máquina não tem. (A conta é a de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).)

## A pasta

```arvore
quitanda/
├── app/ # o programa
├── infra/ # a nuvem
│   ├── modelo/ # o que é igual em todo ambiente
│   └── ambientes/ # só os valores que mudam
│       ├── teste.json
│       └── producao.json
├── confere.sh
└── .gitignore # cdk.out, .terraform, *.tfstate, .env
```

`infra/` fica ao lado do programa, no mesmo repositório. A mudança que pede uma fila nova e o código que usa a fila passam na **mesma revisão**.

## O preparo único da conta

**CDK.** Ele precisa de um balde para os pacotes, um repositório de imagens e papéis próprios. Um comando cria tudo, uma vez por conta **e** por região:

```bash trecho
cdk bootstrap aws://123456789012/sa-east-1
```

Isso vira uma pilha chamada `CDKToolkit`. Sem ela, o primeiro `cdk deploy` para com a mensagem de que o ambiente não foi preparado. Por padrão, o papel que executa as criações tem `AdministratorAccess`. Em conta compartilhada, limite com `--cloudformation-execution-policies`.

**Terraform.** Ele anota o que criou em um arquivo de **estado**. No seu computador, o colega não enxerga. Guarde em um balde com versões:

```hcl versoes.tf
terraform {
  required_version = ">= 1.11"
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
  backend "s3" {
    bucket       = "quitanda-estado-123456789012"
    key          = "loja/teste.tfstate"
    region       = "sa-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region = "sa-east-1"
  default_tags { tags = { projeto = "loja", ambiente = "teste" } }
}
```

```text saída
Success! The configuration is valid.
```

O `use_lockfile` impede que duas pessoas apliquem ao mesmo tempo. O estado pode conter **senhas**: balde fechado, criptografado e com acesso restrito.

**CloudFormation puro** não precisa de preparo. A AWS guarda o estado por você.

## Antes do primeiro deploy

**Lista curta**

```fluxo
Conta separada | teste longe da produção
Alerta de gasto | um orçamento de US$ 5
Perfil e região | fixos no projeto, sem depender do padrão
Etiquetas | projeto e ambiente em tudo
Conferir no CI | lint e plano a cada mudança
Apagar | testar a remoção no primeiro dia
```

O último item é o menos lembrado. Crie, apague, e veja na conta se **sobrou** algo. O [alerta de gasto](/conceitos/alertas-de-custo-com-aws-budgets) pega o que escapar.

## Quanto custa

As ferramentas são gratuitas. O balde do CDK guarda um pacote por publicação e cresce sem parar: `cdk gc`, ainda em fase de prévia, limpa os antigos. O balde de estado do Terraform custa centavos.

> [!atencao] A versão que só um tem
>
> Uma pessoa atualiza o CDK global, gera arquivos novos, e ninguém mais consegue publicar: `Cloud assembly schema version mismatch`. Instale as ferramentas **dentro do projeto** e chame com `npx cdk`. A versão vai para o Git junto com o resto.
