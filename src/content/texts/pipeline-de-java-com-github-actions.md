> [!definicao]
>
> Um **pipeline** é uma sequência de passos que roda sozinha a cada mudança no código: compilar, testar, empacotar, publicar. O **GitHub Actions** é o serviço do GitHub que a executa, a partir de um arquivo dentro do projeto.

> [!analogia] A vistoria da montanha-russa
>
> Toda manhã, antes de abrir o parque, a **mesma** lista: travas, trilho, freio, uma volta vazia. Não importa se ontem estava tudo bem, nem se a fila já está enorme. Se um item falha, o brinquedo não abre, e ninguém discute. A lista não depende da memória nem do humor de quem confere. E a ordem não é por acaso: o que se vê em um minuto vem antes da volta de teste.

```animacao
vistoria-da-montanha-russa-java
```

## O arquivo

```yaml .github/workflows/entrega.yml
name: entrega

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  testar:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 25
          cache: maven
      - run: ./mvnw -B -ntp verify
      - if: failure()
        uses: actions/upload-artifact@v7
        with:
          name: relatorio-dos-testes
          path: target/surefire-reports

  publicar:
    needs: testar
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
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

O programa `actionlint` confere o arquivo na sua máquina, antes de enviar. Neste, não achou nada. Trocando `needs: testar` por `needs: teste`, um nome que não existe:

```text saída
errado.yml:29:3: job "publicar" needs job "teste" which does not exist in this workflow [job-needs]
   |
29 |   publicar:
   |   ^~~~~~~~~
```

## Lendo

- **`on`**: roda em todo pedido de mudança e em tudo o que chega à `main`
- **`setup-java`** com `cache: maven`: instala o Java e guarda as dependências entre uma vez e outra
- **`verify`**, e não `test`: roda também os testes de integração, se você usa o Failsafe
- **`needs`**: só publica se os testes passaram
- **`if: failure()`**: guarda o relatório quando dá errado, que é quando ele faz falta
- **`-B -ntp`**: sem perguntas e sem encher o log com barras de download

Os testes que usam [Testcontainers](/conceitos/testcontainers-em-java) funcionam sem configurar nada: a máquina já vem com Docker.

## Uma imagem, vários ambientes

A etiqueta é o número do commit (`github.sha`). Essa **mesma** imagem vai para a homologação e, aprovada, para a produção. Só muda a [configuração](/conceitos/configuracao-e-perfis-no-spring), que vem de fora.

Montar de novo “para produção” gera outra imagem, que ninguém testou.

## A ordem dos passos

**Do rápido ao demorado**

```fluxo
compilar (segundos)
testes de unidade
testes com banco
imagem e verificação de falhas conhecidas
publicar
```

Acima de dez minutos, as pessoas param de esperar e juntam cinco mudanças em uma. Rode testes em paralelo e separe os lentos.

## Segurança do pipeline

Ele tem a chave da sua casa. Quem entra nele publica no seu lugar.

- `permissions` começa **só leitura**, e cada trabalho pede o que precisa
- Senhas ficam em *secrets*, nunca no arquivo
- Para a nuvem, prefira a identidade temporária (OIDC) a uma chave guardada
- `@v7` aponta para o que o dono da action quiser. Para actions de terceiros, fixe o **commit inteiro**

- [ ] Nada chega à `main` sem passar pelos testes
- [ ] A imagem é montada uma vez só
- [ ] As permissões são mínimas
- [ ] O pipeline leva menos de dez minutos

> [!nao] Não depende do GitHub
>
> GitLab CI, Jenkins e outros fazem o mesmo com outro arquivo. Por isso, mantenha a inteligência no Maven ou no Gradle, e este arquivo curto.

> [!atencao] “Roda de novo que passa”
>
> Teste que às vezes falha ensina a equipe a ignorar o vermelho. No dia do erro de verdade, alguém também manda rodar de novo. Conserte-o ou tire-o.
