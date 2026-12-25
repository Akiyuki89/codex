> [!definicao]
>
> Se os commits seguem um padrão, uma ferramenta consegue **calcular a próxima versão**, escrever as notas e publicar. Ninguém decide número no grito.

## Do commit à versão

| Commit | Versão 1.4.2 vira |
| --- | --- |
| `fix: corrige o frete` | 1.4.3 |
| `feat: frete grátis` | 1.5.0 |
| `feat!: troca o formato da API` | 2.0.0 |
| `docs: ajusta o README` | Sem versão nova |

A exclamação, ou um rodapé `BREAKING CHANGE:`, avisa que algo **quebra** para quem já usa.

## Ferramentas

- **release-please:** mantém um PR aberto com a próxima versão e as notas. Aceitou, publicou.
- **semantic-release:** publica direto a cada merge, sem PR.
- **Changesets:** cada PR traz um arquivo descrevendo a mudança. Forte em monorepos.

## Com o release-please

```yaml .github/workflows/release.yml
name: Release
on:
  push:
    branches: [main]

permissions:
  contents: write
  pull-requests: write

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: googleapis/release-please-action@v5
        with:
          release-type: node
```

> [!atencao] Automatizar a versão não dispensa os testes
>
> A ferramenta acredita na mensagem. Se alguém escreveu `fix` em algo que quebra a API, sai um *patch* que derruba quem usa.

## Quando não usar

Em um site ou serviço interno, com deploy várias vezes ao dia, o número da versão não diz nada a ninguém. O hash do commit já basta.
