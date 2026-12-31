> [!definicao]
>
> No fluxo com **pull request**, ninguém aplica da própria máquina. Você propõe, o robô mostra o efeito, um colega aprova e o robô aplica.

> [!analogia] A torre de controle
>
> Cada piloto sabe pilotar. Mesmo assim, ninguém pousa sem falar com a **torre**. Não é falta de confiança: é que só a torre vê **todos os aviões**.

```animacao
torre-de-controle-terraform
```

## O caminho

**De uma ideia ao ar**

```fluxo
Você cria um branch e muda o código
Abre o pull request
O robô roda fmt, validate, lint e segurança
O robô faz o plano e cola no pull request
Um colega lê o plano e aprova
A mudança entra na main
O robô aplica
```

## O que cada etapa barra

| Etapa | Barra |
| --- | --- |
| `fmt -check` | Código fora do padrão |
| `validate` | Erro de digitação |
| [TFLint](/conceitos/tflint) | Máquina que não existe |
| [Trivy](/conceitos/trivy-e-checkov-no-terraform) | Banco com endereço público |
| `plan` | Falta de permissão, valor recusado |
| Pessoa | A má ideia bem escrita |

As baratas e rápidas primeiro. Não faz sentido esperar cinco minutos de plano para descobrir um espaço sobrando.

## Aplicar antes ou depois de juntar?

Há duas escolas:

| | Aplica **depois** do merge | Aplica **antes** do merge |
| --- | --- | --- |
| Quem usa | GitHub Actions, HCP Terraform | [Atlantis](/conceitos/atlantis) |
| A `main` mostra | O que **deveria** estar no ar | O que **está** no ar |
| Se o apply falhar | A `main` está à frente; abra outro pull request | Corrija no mesmo pull request |
| Mais simples | Sim | |

As duas funcionam. Comece aplicando depois do merge.

## Regras do repositório

- [ ] `main` protegida: só com pull request
- [ ] Ao menos uma aprovação
- [ ] As verificações do robô são obrigatórias
- [ ] O branch precisa estar em dia com a `main`
- [ ] Um `apply` por vez, em fila

A quarta evita um acidente curioso: dois pull requests com planos bons **separados**, e ruins **juntos**.

## E a emergência?

O site caiu, e o robô leva dez minutos. Tenha um caminho rápido combinado: uma pessoa de plantão, com acesso temporário, aplica da máquina dela, e o pull request vem **em seguida**. O que não pode é isso virar o normal.

> [!sim] Mudanças pequenas
>
> Um pull request com cinco recursos é lido em dois minutos. Um com cinquenta recebe um “parece bom”.

> [!nao] Metade do time aplica pelo robô e a outra metade da própria máquina
>
> É o pior dos mundos. Cada um tem um código diferente, e o último a aplicar desfaz o trabalho dos outros.

> [!atencao] Sozinho também vale
>
> Mesmo sem um colega, o pull request obriga você a **ler o plano com calma** e deixa a história registrada.
