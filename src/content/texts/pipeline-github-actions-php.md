> [!definicao]
>
> Um **pipeline** é uma sequência de passos que roda sozinha a cada envio de código: instalar, conferir, testar, empacotar. **GitHub Actions** é o serviço do GitHub que executa esses passos, descritos em um arquivo **YAML** dentro do projeto.

> [!analogia] O portão do aeroporto
>
> Documento, raio-x, portão. **Todo passageiro, toda vez**, na mesma ordem. O piloto com trinta anos de casa também passa. Ninguém decide, com pressa, pular o raio-x hoje. E o documento vem antes: para que examinar a mala de quem não vai embarcar?

```animacao
portao-do-aeroporto-php
```

## Os comandos primeiro

O pipeline deve ser curto. A inteligência fica no `composer.json`, e serve também no seu computador:

```json
{
    "scripts": {
        "estilo": "php-cs-fixer check",
        "analise": "phpstan analyse",
        "testes": "phpunit",
        "conferir": ["@estilo", "@analise", "@testes"]
    }
}
```

Antes de enviar, `composer conferir`. Se passa aqui, tende a passar lá.

## O arquivo

```yaml .github/workflows/entrega.yml
name: entrega

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: entrega-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  conferir:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    strategy:
      fail-fast: false
      matrix:
        php: ['8.5', '8.6']
    services:
      banco:
        image: postgres:17-alpine
        env:
          POSTGRES_PASSWORD: teste
        ports: ['5432:5432']
        options: >-
          --health-cmd "pg_isready -U postgres"
          --health-interval 2s
          --health-retries 15
    steps:
      - uses: actions/checkout@v7

      - uses: shivammathur/setup-php@v2
        with:
          php-version: ${{ matrix.php }}
          extensions: pdo_pgsql, intl
          coverage: none

      - run: composer validate --strict
      - run: composer install --prefer-dist --no-progress
      - run: composer audit
      - run: composer estilo
      - run: composer analise
      - run: composer testes
        env:
          BANCO: pgsql:host=127.0.0.1;user=postgres;password=teste

  imagem:
    needs: conferir
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v7
      - uses: docker/setup-buildx-action@v4
      - uses: docker/login-action@v4
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v7
        with:
          push: true
          tags: ghcr.io/${{ github.repository }}:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

O `actionlint` é um conferidor desse tipo de arquivo. Rodei antes de publicar, e ele não apontou nada:

```text saída
1.7.12
nenhum problema
```

O arquivo não foi executado no GitHub. A sintaxe e os nomes foram conferidos.

## O que cada parte faz

| Parte | Para quê |
| --- | --- |
| `matrix` | roda tudo em duas versões do PHP, em paralelo |
| `services` | um PostgreSQL de verdade, só para os testes |
| `composer validate` | `composer.json` e `.lock` combinam? |
| `composer audit` | alguma biblioteca tem falha conhecida? |
| `needs` | a imagem só é montada se tudo passou |
| `github.sha` | cada imagem leva o número do commit |
| `concurrency` | um envio novo no mesmo pedido cancela o anterior |

Os passos rápidos vêm antes. Um erro de estilo aparece em segundos, sem esperar os testes.

A imagem é montada **uma vez** e é a mesma em homologação e em produção. Montar de novo para cada ambiente é publicar algo que ninguém testou.

## Segurança do pipeline

Ele pode publicar no seu lugar. Quem o controla controla o site.

- [ ] `permissions` começa só com leitura, e cada trabalho pede o que precisa.
- [ ] Senhas em *secrets*, nunca no arquivo.
- [ ] Ações de terceiros fixadas pelo **commit inteiro**, e não por `@v2`, que o dono pode mudar.
- [ ] Para entrar na nuvem, identidade temporária (OIDC) no lugar de chave guardada.
- [ ] Nada de escrever dados do pedido de revisão, como o título, direto em um `run`: use uma variável de ambiente.

## Fazer valer

No GitHub, proteja a `main`: exija revisão e exija o `conferir` verde. Sem isso, o pipeline é só um conselho.

## Quando demora

Passou de dez minutos, as pessoas juntam mudanças e o problema cresce. Na ordem: guarde o cache do Composer, rode testes em paralelo (`paratest` ou `pest --parallel`) e separe os de navegador em outro trabalho.

> [!nao] Não é só GitHub
>
> GitLab CI, Bitbucket e Jenkins fazem o mesmo com outra sintaxe. Com os comandos no `composer.json`, trocar de serviço é reescrever trinta linhas.

> [!atencao] O que fica
>
> Comandos no projeto, passos curtos no arquivo, rápido antes do lento. Uma imagem por commit, montada só no verde.
