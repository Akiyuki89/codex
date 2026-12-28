> [!definicao]
>
> **Poder mínimo** é dar a cada *job* só a permissão que ele usa, e a cada peça de fora só a versão que você leu. Quando algo der errado, o estrago cabe naquele cômodo.

> [!analogia] A chave do manobrista
>
> Alguns carros vêm com uma segunda chave. Ela abre a porta e liga o motor, e **não abre o porta-malas** nem o porta-luvas. Você não acha que o manobrista é ladrão. Só não há motivo para entregar mais do que ele precisa para estacionar.

```animacao
chave-do-manobrista-gha
```

## Um fluxo perigoso, linha por linha

Este tem quatro defeitos, todos comuns em projetos sérios:

```yaml ruim.yml
name: Boas-vindas
on: pull_request_target
jobs:
  oi:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - run: echo "Obrigado por ${{ github.event.pull_request.title }}"
```

O `zizmor`, um inspetor de fluxos, encontra tudo sem rodar nada:

```bash
zizmor --offline .github
```

```text
warning[excessive-permissions]: overly broad permissions
error[dangerous-triggers]: use of fundamentally insecure workflow trigger
error[template-injection]: code injection via template expansion
error[unpinned-uses]: unpinned action reference
```

| Achado | Em português |
| --- | --- |
| `dangerous-triggers` | O gatilho roda com as chaves da casa, a pedido de um estranho |
| `template-injection` | O título do pull request vira comando |
| `unpinned-uses` | A peça de fora pode ser trocada sem você saber |
| `excessive-permissions` | Sem `permissions`, vale o padrão do repositório |

No nosso projeto, ele termina com `No findings to report`. O *job* `fluxos` roda essa inspeção sempre que alguém mexe em `.github/`.

## Etiqueta ou commit

```yaml
- uses: actions/checkout@v7                                               # a etiqueta
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1  # o commit
```

`v7` é um adesivo. Quem controla o repositório pode descolar e colar em outro commit. Em março de 2025, invasores fizeram isso com a `tj-actions/changed-files`, usada por mais de vinte mil repositórios. As etiquetas passaram a apontar para um código que **escrevia os segredos no registro da execução**. Quem tinha prendido pelo SHA continuou na versão boa.

Para achar o commit de uma etiqueta:

```bash
git ls-remote https://github.com/actions/checkout 'refs/tags/v7.0.1*'
```

O GitHub também tem uma opção, nas configurações de Actions, que **recusa** peças sem SHA. Ligue-a depois de prender todas.

## Prender sem apodrecer

Preso, o código não muda nem para melhor. O Dependabot propõe a troca:

```yaml .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: github-actions
    directories: ["/", "/.github/actions/*"]
    schedule:
      interval: weekly
    cooldown:
      default-days: 7 # versão recém-saída espera: quase todo ataque é descoberto em poucos dias
    groups:
      actions:
        patterns: ["*"]
```

`cooldown` faz a versão esperar sete dias. A maioria dos ataques desse tipo é descoberta em horas ou dias. Quem atualiza no primeiro minuto é o provador da comida do rei.

O comentário `# v7.0.1` ao lado do SHA não é enfeite: o Dependabot o lê e atualiza junto.

## Quem revisa a esteira

```text .github/CODEOWNERS
/.github/     @hortas/esteira
/ferramentas/ @hortas/esteira
```

Quem muda `.github/` muda **quem pode publicar**. Essa pasta merece dono, como mostramos em [CODEOWNERS](/conceitos/codeowners).

## A credencial que fica na pasta

Por padrão, `actions/checkout` deixa a credencial guardada para os próximos passos usarem o Git. Qualquer programa que rode depois consegue pegá-la. Nenhum *job* nosso precisa dela, então todos usam `persist-credentials: false`.

> [!nao] “Ninguém vai atacar um projeto pequeno”
>
> Esses ataques não escolhem alvo. Trocam uma peça popular e colhem as chaves de todos que a usam. Um projeto pequeno com uma chave da nuvem vale uma conta de mineração no fim do mês.

> [!atencao] O SHA prende uma camada
>
> A ação que você prendeu pode, por dentro, chamar outra por etiqueta. Prefira ações pequenas, de quem você conhece, e leia o `action.yml`. A mais segura é a que você não precisou usar: a nossa `planejar` nasceu assim.
