> [!definicao]
>
> O **OpenTofu** é uma cópia independente do Terraform, mantida pela Linux Foundation. Ele nasceu quando a HashiCorp trocou a licença do Terraform, em agosto de 2023.

> [!analogia] A receita da família
>
> A avó sempre deixou qualquer um copiar o caderno de receitas. Um dia, ela avisou: “podem cozinhar à vontade, mas ninguém abre restaurante concorrente com ele”. Uma parte dos netos pegou a **última cópia livre** e continuou o caderno por conta própria.

```animacao
caderno-da-avo-terraform
```

## O que aconteceu

**Linha do tempo**

```fluxo
Até a versão 1.5, o Terraform usa a licença MPL, de código aberto
Em agosto de 2023, as versões novas passam para a licença BUSL
Empresas e pessoas criam o OpenTofu a partir do código aberto
Em janeiro de 2024, sai o OpenTofu 1.6, sob a Linux Foundation
Hoje os dois evoluem separados
```

A BUSL deixa o código **visível** e permite usar, inclusive em produção. O que ela proíbe é oferecer a terceiros um produto que **concorra** com os da HashiCorp, que hoje pertence à IBM.

## Isso me atinge?

| Situação | Pode usar o Terraform? |
| --- | --- |
| Estudar | Sim |
| Cuidar da nuvem da sua empresa | Sim |
| Prestar consultoria e criar a nuvem do cliente | Sim, é uso comum |
| Vender uma plataforma que roda Terraform para os outros | Leia a licença com um advogado |

## O que muda no dia a dia

O comando é `tofu` no lugar de `terraform`:

```bash
tofu init
tofu plan
tofu apply
```

Os arquivos `.tf`, os providers e a maior parte dos módulos funcionam nos dois. As diferenças estão nas bordas:

| | Terraform | OpenTofu |
| --- | --- | --- |
| Dono | HashiCorp, da IBM | Linux Foundation |
| Licença | BUSL | MPL, aberta |
| Serviço oficial | HCP Terraform | Não tem; há serviços de terceiros |
| Criptografar o estado no próprio programa | Não | Sim |
| Stacks e Terraform Policy | Sim | Não |
| Extensão exclusiva | | `.tofu` |

## Qual escolher

- **Aprendendo ou em um time que já usa Terraform:** siga com ele. Vaga de emprego e material de estudo quase sempre dizem “Terraform”.
- **Precisa de licença aberta por regra da empresa:** OpenTofu.
- **Quer o estado criptografado sem depender do servidor:** OpenTofu.

Nesta trilha, os exemplos foram executados com o Terraform 1.17. O que for exclusivo dele está avisado.

> [!nao] Alternar entre os dois no mesmo projeto
>
> O estado guarda a versão de quem escreveu por último. Escolha um, escreva no README e fixe a versão.

> [!atencao] Antes de migrar, teste o plano
>
> O caminho seguro é copiar o estado, rodar `tofu init` e `tofu plan` e exigir “nenhuma mudança”. Quanto mais recursos exclusivos o projeto usa, menos provável é essa resposta.
