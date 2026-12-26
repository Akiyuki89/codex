> [!definicao]
>
> **Jobs** são independentes: rodam ao mesmo tempo, em máquinas diferentes. A palavra `needs` diz “**espere aquele terminar bem**”.

> [!analogia] Montando um jantar
>
> Um faz a salada enquanto outro assa a carne: **em paralelo**. Mas ninguém serve a mesa antes de a carne ficar pronta: **em ordem**.

```animacao
jantar-em-paralelo
```

## Na prática

```yaml
name: Entrega
on:
  push:
    branches: [main]
permissions:
  contents: read

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - run: echo "verificando estilo"

  testes:
    runs-on: ubuntu-latest
    steps:
      - run: echo "testando"

  build:
    needs: [lint, testes]
    runs-on: ubuntu-latest
    steps:
      - run: echo "gerando o pacote"

  publicar:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - run: echo "publicando"
```

`lint` e `testes` correm juntos. `build` espera **os dois**. Se `testes` falhar, `build` e `publicar` aparecem como pulados.

## Um job ou vários?

| Separe quando | Junte quando |
| --- | --- |
| Podem correr em paralelo e demoram | Cada um leva segundos |
| Precisam de permissões diferentes | Usam os mesmos arquivos |
| Precisam de outra máquina | A instalação pesa mais que o trabalho |

> [!nao] Job que só repete a preparação
>
> Cinco jobs de 20 segundos, cada um gastando um minuto com `npm ci`, demoram mais do que um job único.

## Dentro do job também dá

Passos rodam em ordem. Quando faz sentido, um grupo pode rodar junto na **mesma máquina**:

```yaml
steps:
  - uses: actions/checkout@v7
  - run: npm ci
  - parallel:
      - run: npm run lint
      - run: npm run typecheck
      - run: npm test
```

É um recurso recente: o verificador `actionlint` 1.7.12 ainda não o reconhece.
