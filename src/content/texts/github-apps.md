> [!definicao]
>
> Um **GitHub App** é uma identidade para o seu robô, com permissões próprias. Ele não usa a conta de ninguém.

## Por que não usar o token de uma pessoa?

A automação da empresa roda com o token da Ana. Ela sai, a conta é desativada, e tudo para na sexta à noite. Além disso, o robô podia fazer **tudo o que a Ana podia**.

## Comparando

| | Token pessoal | GitHub App |
| --- | --- | --- |
| Age como | Você | O próprio app |
| Permissões | As que você der | Por instalação |
| Duração | Até o prazo escolhido | 1 hora, renovado sozinho |
| Bom para | Um script seu | Automação da equipe |

## Como ele entra

```fluxo
Chave privada do app
JWT curto
Token da instalação (1 hora)
Chamadas à API
```

Em um workflow, uma action oficial cuida disso:

```yaml
steps:
  - uses: actions/create-github-app-token@v3
    id: app
    with:
      client-id: ${{ vars.APP_CLIENT_ID }}
      private-key: ${{ secrets.APP_PRIVATE_KEY }}
  - run: gh issue list --repo empresa/outro-repositorio
    env:
      GH_TOKEN: ${{ steps.app.outputs.token }}
```

> [!sim] Quando o `GITHUB_TOKEN` basta
>
> Dentro do Actions, para mexer no **mesmo** repositório, use o token que já vem pronto. O app é necessário para alcançar outros repositórios, ou quando o PR do robô precisa disparar outros workflows sem aprovação manual.
