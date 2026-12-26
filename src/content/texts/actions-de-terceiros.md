> [!definicao]
>
> Quando você escreve `uses: alguem/algo@v3`, executa **código de outra pessoa** na sua máquina de CI, com os seus segredos por perto.

> [!analogia] O fornecedor da cozinha
>
> Você provou o molho e gostou. A etiqueta `v3` diz só “molho da marca X”. Se trocarem a receita **dentro do mesmo pote**, você serve sem saber.
>
> O SHA é o lacre: se o conteúdo mudar, o número muda.

```animacao
lacre-do-pote
```

## Tag ou SHA

```yaml Tag, que pode mudar
- uses: actions/checkout@v7
```

```yaml SHA completo, que não muda
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

Para descobrir o SHA de uma tag:

```bash
git ls-remote https://github.com/actions/checkout refs/tags/v7.0.1
```

> [!nao] SHA curto
>
> `@3d3c42e` não protege. Precisa ser o SHA **completo**, com 40 caracteres.

## O lockfile: o jeito mais novo

O SHA trava a action que você chama, mas **não as que ela chama por dentro**. O lockfile trava todas:

```bash
gh extension install github/gh-actions-lock
gh actions-lock
git add .github/workflows/actions.lock
```

| | Tag | SHA | Lockfile |
| --- | --- | --- | --- |
| Alguém pode trocar o código | Sim | Não | Não |
| Trava as dependências internas | Não | Não | Sim |
| Workflow legível | Sim | Não muito | Sim |
| Vale para workflows reutilizáveis | – | Sim | **Não**: use SHA neles |

Para mudar uma versão, rode `gh actions-lock` de novo. Nunca edite o arquivo à mão.

## Mantendo em dia

```yaml .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7
```

`cooldown` espera uma semana antes de propor a versão nova. Muitos ataques são descobertos nesses primeiros dias.

## Antes de usar uma action

- [ ] Dá para resolver com dois comandos em `run`?
- [ ] Quem mantém? É conhecido, e há atividade recente?
- [ ] Li o `action.yml` e sei o que ela executa?
- [ ] O job dela tem só as permissões e os segredos necessários?
