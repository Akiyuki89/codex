> [!definicao]
>
> Uma **imagem** Docker é a caixa com o programa e tudo de que ele precisa para rodar. Ela é feita de **camadas**, guardadas e enviadas uma a uma. Só viaja a camada que mudou.

> [!analogia] A marmita e a cozinha
>
> A Lia vai almoçar no parque. Ela pode levar a **marmita**. Ou pode levar a cozinha: o fogão, o saco de arroz, o livro de receitas, a panela suja. A comida é a mesma. A segunda opção é pesada, demora a carregar, e um estranho pode mexer no fogão. E, se amanhã mudar só o suco, ninguém quer refazer a marmita inteira: troca-se o copo.

```animacao
marmita-e-cozinha-java
```

## Do jeito ingênuo

```dockerfile
FROM maven:3-eclipse-temurin-25
WORKDIR /app
COPY . .
RUN mvn -q package -DskipTests
CMD ["java", "-jar", "target/cantina-0.0.1-SNAPSHOT.jar"]
```

Funciona. E leva para o servidor o Maven, o compilador, o seu código-fonte e centenas de arquivos baixados. Além disso, qualquer vírgula mudada refaz **tudo**.

## Em duas etapas

```dockerfile Dockerfile
# 1. a oficina: tem Maven e o JDK
FROM maven:3-eclipse-temurin-25 AS oficina
WORKDIR /obra
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests && cp target/*.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --launcher --destination camadas

# 2. a loja: só o que roda
FROM eclipse-temurin:25-jre-noble
WORKDIR /app
RUN useradd --system --uid 1001 cantina
COPY --from=oficina /obra/camadas/dependencies/ ./
COPY --from=oficina /obra/camadas/spring-boot-loader/ ./
COPY --from=oficina /obra/camadas/snapshot-dependencies/ ./
COPY --from=oficina /obra/camadas/application/ ./
USER cantina
EXPOSE 8080
ENTRYPOINT ["java", "org.springframework.boot.loader.launch.JarLauncher"]
```

Lendo devagar:

- **O `pom.xml` primeiro.** As dependências só são baixadas de novo se **ele** mudar
- **`jarmode=tools`** abre o `.jar` do Spring Boot em quatro pastas, da que menos muda para a que mais muda
- **`FROM` pela segunda vez**: começa uma caixa limpa. Só entra o que o `COPY --from` buscar
- **`USER cantina`**: se alguém invadir o programa, não ganha o contêiner inteiro

E um arquivo `.dockerignore`, para nem mandar o que não interessa:

```text .dockerignore
target
.git
.idea
*.md
```

## Quanto se ganha

A mesma cantina, com o tamanho que viaja pela rede:

```text saída
tudo dentro, com Maven e código     271 MB
duas etapas, com o JRE              125 MB
duas etapas, distroless              94 MB
duas etapas, com jlink               91 MB
```

Mas o ganho do dia a dia é outro. Mudei **uma palavra** no código e montei de novo:

| | O que precisa ser enviado |
| --- | --- |
| Do jeito ingênuo | 99,7 MB |
| Em camadas | 78 **KB** |

As dependências, com 22 MB, já estavam lá.

## Qual base

| Base | Tem dentro | Boa para |
| --- | --- | --- |
| `eclipse-temurin:25-jre-noble` | Ubuntu e o JRE | Começar; tem terminal para investigar |
| `gcr.io/distroless/java25-debian13` | Só o JRE, **sem** terminal | Produção mais fechada |
| `jlink` sobre uma base mínima | Só os módulos que você usa | Quem quer apertar mais |

No distroless, não há `bash` para ninguém, nem para você. Investigue por [métricas](/conceitos/metricas-com-micrometer) e logs.

Fixe a versão. `latest` hoje é uma coisa, e na próxima publicação, outra. E remonte a imagem de tempos em tempos, mesmo sem mudar o código: a base recebe correções de segurança.

## Sem Dockerfile

- `mvn spring-boot:build-image` monta a imagem com Buildpacks, já em camadas
- O **Jib**, do Google, monta sem precisar do Docker instalado

São ótimos padrões. O Dockerfile vale quando você precisa mandar em cada detalhe.

- [ ] Há duas etapas, e o Maven fica na primeira
- [ ] O `pom.xml` é copiado antes do código
- [ ] O programa roda com um usuário comum
- [ ] Nenhuma senha está na imagem

> [!nao] Com colchetes
>
> `ENTRYPOINT ["java", ...]` faz do Java o processo principal, que recebe o aviso de desligar. Sem colchetes, quem recebe é um terminal no meio do caminho, e o [desligamento gracioso](/conceitos/desligamento-gracioso-em-java) não acontece.

> [!atencao] Alpine por ser pequena
>
> Ela usa outra biblioteca básica do sistema (musl). O Java funciona nas imagens próprias para isso, mas algumas dependências com código nativo não. Teste antes de economizar esses megabytes.
