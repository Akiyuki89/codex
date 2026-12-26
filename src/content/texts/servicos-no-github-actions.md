> [!definicao]
>
> **Services** são contêineres que ficam de pé durante o job, como um PostgreSQL só para os testes.

> [!analogia] O banco de mentirinha que é de verdade
>
> É como alugar um palco para o ensaio: mesmo piso, mesmas luzes. Quando o ensaio acaba, **desmontam tudo**, e o próximo começa do zero.

## PostgreSQL ao lado dos testes

```yaml
jobs:
  integracao:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:18-alpine
        env:
          POSTGRES_PASSWORD: so-para-teste
          POSTGRES_DB: loja_teste
        ports:
          - 5432:5432
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 5s
          --health-timeout 3s
          --health-retries 10
    env:
      DATABASE_URL: postgres://postgres:so-para-teste@localhost:5432/loja_teste
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run migrar
      - run: npm run test:integracao
```

O GitHub espera o serviço ficar **healthy** antes do primeiro passo.

> [!nao] Esquecer o health check
>
> O contêiner “subiu” não significa “o banco aceita conexões”. Os testes falham às vezes, e parece azar.

## localhost ou nome do serviço?

| O job roda | Endereço do banco |
| --- | --- |
| Direto na máquina, sem `container:` | `localhost:5432` |
| Dentro de `container:` | `postgres:5432` |

## Já tem um Compose?

```yaml
steps:
  - uses: actions/checkout@v7
  - run: docker compose up -d --wait
  - run: npm run test:integracao
  - if: ${{ !cancelled() }}
    run: docker compose logs
```

`--wait` espera os health checks do arquivo. Assim, CI e máquina local usam **a mesma definição**.

> [!atencao] Senha de teste pode ficar no arquivo
>
> Este banco vive dois minutos e não guarda nada. Só não reaproveite a senha em lugar nenhum.
