> [!definicao]
>
> O **Atlantis** é um programa que você instala em um servidor. Ele escuta os pull requests, comenta o plano e, quando alguém escreve `atlantis apply`, aplica.

> [!analogia] O garçom
>
> Você não entra na cozinha. Fala com o garçom, ele repete o pedido, você confirma, ele leva. Enquanto a sua mesa está sendo atendida, **ninguém mexe no seu pedido**.

```animacao
garcom-repete-o-pedido-terraform
```

## A conversa

```text em um pull request
ana         abriu o pull request "Aumenta o disco do banco"
atlantis    Plan: 0 to add, 1 to change, 0 to destroy.
bia         aprovou
ana         atlantis apply
atlantis    Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
atlantis    juntou o pull request na main
```

Tudo fica na mesma página: o pedido, o plano, a aprovação e o resultado.

## A configuração

```yaml atlantis.yaml
version: 3
automerge: true

projects:
  - name: rede
    dir: producao/rede
    terraform_version: v1.17.3

  - name: loja
    dir: producao/loja
    terraform_version: v1.17.3
    autoplan:
      when_modified: ["*.tf", "../../modulos/servico/**/*.tf"]
    apply_requirements: [approved, mergeable]
```

`apply_requirements` impede o `apply` sem aprovação. `when_modified` refaz o plano quando o módulo muda.

## A trava por pull request

Se a Ana tem um plano aberto para `producao/loja`, o pull request do Beto na mesma pasta recebe um aviso: **travado pelo pull request 87**. Isso evita que os dois planos fiquem velhos um por causa do outro. A trava sai quando o pull request fecha, ou com `atlantis unlock`.

## Comparado com o Actions

| | GitHub Actions | Atlantis |
| --- | --- | --- |
| Quem hospeda | GitHub | **Você** |
| Aplica | Depois do merge | Antes do merge |
| Trava entre pull requests | Não | Sim |
| Funciona com GitLab, Bitbucket, Azure DevOps | Só GitHub | Sim |
| Manter | Dois arquivos | Um servidor, atualizações, segurança |

```ramos
Vale a pena?
Um ou dois projetos -> Actions
Muitos projetos, um time que já cuida de servidores -> Atlantis
Ninguém quer cuidar de servidor -> HCP Terraform
```

## A segurança

O servidor tem poder para mudar a produção, e obedece a **comentários**.

- Configure o segredo do webhook: só o GitHub consegue chamar.
- Limite os repositórios com `--repo-allowlist`.
- Não use em repositório público. Um pull request pode trazer um código que roda durante o **plano**, antes de qualquer aprovação.
- A tela de administração não deve ficar aberta na internet.

> [!nao] Achar que o plano é inofensivo
>
> Um `data "external"` ou um provider desconhecido executa programas já no `plan`. Quem abre um pull request consegue rodar código no servidor.

> [!atencao] Só pela documentação
>
> Não instalei o Atlantis para esta página. O formato do arquivo é o da documentação oficial, na versão 0.50.
