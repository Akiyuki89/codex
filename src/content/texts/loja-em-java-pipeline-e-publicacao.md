> [!definicao]
>
> O **pipeline** é a sequência automática que testa, empacota e publica. A **imagem** é o pacote com a loja e tudo de que ela precisa para abrir em qualquer servidor.

> [!analogia] A dobra do paraquedas
>
> Quem salta não dobra o paraquedas **na porta do avião**. Ele foi dobrado em uma mesa limpa, sempre nos mesmos passos, conferido por outra pessoa e **lacrado** com um número. Se algo der errado, sabe-se quem dobrou e quando. E há um segundo paraquedas. Publicar um sistema devia ter essa calma.

```animacao
dobra-do-paraquedas-java
```

## A imagem

```dockerfile Dockerfile
# 1. a oficina: Maven e JDK. Não vai para a loja
FROM maven:3-eclipse-temurin-25 AS oficina
WORKDIR /obra
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -Dmaven.test.skip=true && cp target/*.jar loja.jar
RUN java -Djarmode=tools -jar loja.jar extract --layers --destination solto

# 2. a loja: só o que roda
FROM eclipse-temurin:25-jre-noble
WORKDIR /app
RUN useradd --system --uid 1001 loja
COPY --from=oficina /obra/solto/dependencies/ ./
COPY --from=oficina /obra/solto/spring-boot-loader/ ./
COPY --from=oficina /obra/solto/snapshot-dependencies/ ./
COPY --from=oficina /obra/solto/application/ ./
# um ensaio de abertura, sem banco nem fila: o Java anota as classes que usou
RUN --mount=type=bind,source=ensaio,target=/ensaio \
    BANCO_SENHA=ensaio SPRING_FLYWAY_ENABLED=false LOJA_CHAVE_PUBLICA=file:/ensaio/publica.pem \
    java -XX:AOTCacheOutput=loja.aot -Dspring.context.exit=onRefresh -jar loja.jar
USER loja
EXPOSE 8080 8081
ENTRYPOINT ["java", "-XX:AOTCache=loja.aot", "-XX:MaxRAMPercentage=70", "-XX:+ExitOnOutOfMemoryError", "-jar", "loja.jar"]
```

Três decisões:

1. **Duas etapas.** Maven, JDK e código-fonte ficam na primeira. Só o resultado vai para a loja
2. **Camadas.** As bibliotecas mudam pouco e vêm antes. Uma mudança no seu código reenvia só a última camada
3. **Ensaio de abertura.** O Java abre uma vez durante a montagem e anota as classes que usou. O banco e a fila ficam de fora: `exit=onRefresh` para antes de ligar a fila, e o Flyway é desligado

A chave pública do ensaio é uma qualquer, criada só para isso. A verdadeira entra por fora, ao abrir.

```text saída
com o ensaio: Started in 1.606 seconds (process running for 1.862)
sem o ensaio:
              Started in 2.786 seconds (process running for 3.111)
```

De **2,8** para **1,6** segundo. Vale pouco para uma loja que fica aberta o mês todo, e muito quando é preciso abrir mais cópias no meio da correria.

## Do commit ao pacote

```yaml .github/workflows/entrega.yml
name: entrega

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: entrega-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  testar:
    runs-on: ubuntu-latest          # já vem com Docker: o Testcontainers funciona
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 25
          cache: maven
      - run: ./mvnw -B -ntp verify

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

A etiqueta da imagem é o **número do commit**, e nunca só `latest`. Deu problema às 12h05? Você sabe exatamente qual código está no ar, e qual era o anterior.

Este arquivo passou no `actionlint`, que confere a escrita. Para vê-lo rodar, ponha em um repositório seu.

## O que a loja recebe por fora

| Variável | O que é |
| --- | --- |
| `BANCO_URL`, `BANCO_USUARIO`, `BANCO_SENHA` | O banco. A senha vem de um cofre |
| `FILA_HOST` | O RabbitMQ |
| `MAQUININHA_URL` | A empresa do cartão |
| `LOJA_CHAVE_PUBLICA` | O endereço da chave que confere as fichas |

A mesma imagem serve para o teste e para a produção. O que muda é só isto.

## Duas cópias

Com uma cópia só, publicar é fechar a loja. Abrimos duas, com 512 MB cada, e mandamos 300 compras por segundo:

```text saída
chamadas 4383, pedidos cobrados 4383
cópia 1 cobrou 2016
cópia 2 cobrou 2367
loja1 431.3MiB / 512MiB
loja2 304.7MiB / 512MiB
```

Elas dividiram o trabalho, e nenhum pedido foi cobrado duas vezes. É o `skip locked` do [carteiro](/conceitos/loja-em-java-pagamento-por-fila). Para trocá-las uma por vez, sem perder pedidos, use a espera antes de fechar, como em [publicar sem parar](/conceitos/publicar-java-sem-parar-o-sistema).

## Antes do meio-dia

- [ ] A versão nova está no ar desde **ontem**, e nada é publicado no dia
- [ ] As migrações servem para a versão nova **e** para a anterior
- [ ] O comando para voltar foi usado uma vez, de propósito
- [ ] As duas cópias já receberam visitas e estão quentes
- [ ] O estoque no banco é o que há na cozinha
- [ ] Alguém está olhando o painel, com o telefone da maquininha à mão

> [!nao] A memória
>
> Uma cópia chegou a 431 dos 512 MB durante o ensaio. É pouca folga. Para o dia da venda, 768 MB dão mais sossego.

> [!atencao] Mudar “só uma coisinha” às 11h50
>
> Toda história de queda começa assim. A venda pode esperar o bolo. O deploy pode esperar a venda.
