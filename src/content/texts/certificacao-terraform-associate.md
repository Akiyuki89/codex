> [!definicao]
>
> A **Terraform Associate** é a certificação inicial da HashiCorp. Ela confirma que você entende os conceitos e o fluxo de trabalho, com questões de **múltipla escolha**.

> [!analogia] A prova teórica da habilitação
>
> Ela não prova que você dirige bem na chuva. Prova que conhece **as placas e as regras**. Quem já dirige passa com uma revisão; quem só decorou as placas descobre o resto na rua.

```animacao
prova-das-placas-terraform
```

## Como é

| | |
| --- | --- |
| Código | 004 |
| Versão cobrada | Terraform 1.12 |
| Formato | Múltipla escolha, on-line, com fiscal |
| Tempo | Uma hora |
| Assuntos | Terraform Community Edition e HCP Terraform |

Preço, idioma e validade mudam: confira na página oficial antes de marcar. O que surgiu **depois** da 1.12, como o `terraform query`, não deve cair.

## O que estudar aqui

| Assunto da prova | Nesta trilha |
| --- | --- |
| Infraestrutura como código | Módulo 1 |
| Providers, versões e lock | Módulo 3 |
| O fluxo: init, plan, apply, destroy | Módulo 4 |
| A linguagem: variáveis, outputs, funções, dependências | Módulos 2 e 3 |
| Condições: `validation`, `precondition`, `check` | Módulo 9 |
| Módulos | Módulo 6 |
| Estado, backend e trava | Módulo 5 |
| Importar, inspecionar, logs | Módulos 5 e 9 |
| HCP Terraform | Módulos 5 e 10 |

## Um plano de quatro semanas

**Uma hora por dia**

```fluxo
Semana 1: módulos 1 a 3, digitando os exemplos
Semana 2: módulos 4 e 5, quebrando o estado de propósito
Semana 3: módulos 6, 9 e o HCP Terraform, com uma conta grátis
Semana 4: guia oficial, item por item, e simulados
```

## Perguntas no estilo da prova

Escolha antes de olhar a resposta.

**1.** Você apagou um bloco `resource` e rodou `apply`. O que acontece com o recurso?
a) Nada  b) É destruído  c) Sai do estado e continua na nuvem

**2.** Qual comando atualiza os providers dentro da faixa permitida?
a) `terraform get`  b) `terraform init -upgrade`  c) `terraform refresh`

**3.** Uma variável é `sensitive = true`. Onde o valor aparece em texto puro?
a) Na tela do plano  b) No arquivo de estado  c) Em lugar nenhum

**4.** `validate` passou. O que está garantido?
a) O `apply` vai funcionar  b) As credenciais servem  c) A configuração é coerente

**5.** Dois recursos, sem citação entre eles. Em que ordem são criados?
a) A do arquivo  b) Alfabética  c) Ao mesmo tempo

**6.** Vários valores para a mesma variável: qual ganha?
a) `terraform.tfvars`  b) `TF_VAR_nome`  c) `-var` no comando

### As respostas

| | Certa | Por quê |
| --- | --- | --- |
| 1 | b | Para sair sem apagar, use `removed` com `destroy = false` |
| 2 | b | Sem `-upgrade`, o lock file manda |
| 3 | b | `sensitive` só esconde da tela |
| 4 | c | Ele não fala com a nuvem |
| 5 | c | Sem ligação, vão em paralelo |
| 6 | c | A linha de comando é a última palavra |

São perguntas escritas por mim, no estilo, e não questões da prova.

## Vale a pena?

```ramos
Para quem?
Primeiro emprego ou mudança de área -> Ajuda a passar pelo filtro
Consultoria que exige certificados -> Sim
Já usa todo dia -> Um repositório público conta mais
```

Há ainda uma prova **profissional**, prática, em que se resolve um cenário na nuvem.

> [!sim] Leia “qual **não**” com calma
>
> Boa parte dos erros é de leitura.

> [!nao] Comprar um “dump” com as questões da prova
>
> É contra o regulamento, pode cancelar o certificado, e muitas respostas estão erradas.

> [!atencao] O melhor simulado
>
> O guia oficial lista cada item com o link da documentação. Se você consegue **explicar** cada um para um colega, está pronto.
