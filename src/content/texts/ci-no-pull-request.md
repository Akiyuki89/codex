> [!definicao]
>
> A **integração contínua** (CI) testa cada pull request em uma **máquina limpa**. Acaba com o “na minha máquina funciona”.

## Um workflow completo

```yaml .github/workflows/ci.yml
name: CI
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verificar:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

- **`permissions`:** só leitura. O CI não precisa escrever no repositório.
- **`concurrency`:** um commit novo cancela a execução anterior.
- **`npm ci`:** instala exatamente o que está no `package-lock.json`.

Os detalhes estão em [Workflows do GitHub Actions](/conceitos/workflow-do-github-actions).

## Vermelho não bloqueia sozinho

Sem configuração, dá para fazer o merge com os testes falhando. Torne a verificação **obrigatória** nas [regras do branch](/conceitos/protecao-de-branches), pelo nome do job: `verificar`.

> [!nao] Workflow obrigatório com filtro de pastas
>
> Se ele só roda quando `src/` muda, um PR de documentação fica esperando para sempre. Deixe o workflow rodar sempre e pule os passos por dentro.

## CI ou hook?

### Hook

Roda no seu computador, em segundos. Avisa cedo, mas pode ser pulado.

### CI

Roda no servidor, igual para todos. É quem decide.
