A ideia é a mesma nas três: **compilar em uma imagem grande e entregar em uma pequena**.

## Go

```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM golang:1.26 AS build
WORKDIR /src
COPY go.mod go.sum* ./
RUN go mod download
COPY . .
RUN --mount=type=cache,target=/root/.cache/go-build \
    CGO_ENABLED=0 go build -ldflags="-s -w" -o /api .

FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /api /api
ENTRYPOINT ["/api"]
```

O `CGO_ENABLED=0` gera um binário que não depende de nenhuma biblioteca do sistema.

> [!atencao] `x509: certificate signed by unknown authority`
>
> A `scratch` é vazia mesmo: não tem certificados, e toda chamada HTTPS falha. A `distroless/static` já traz certificados, fusos horários e um usuário sem privilégios.

## Java

```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM maven:3-eclipse-temurin-25 AS build
WORKDIR /src
COPY pom.xml .
RUN --mount=type=cache,target=/root/.m2 mvn -q dependency:go-offline
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -q package -DskipTests

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /src/target/*.jar app.jar
USER 1001
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```

> [!sim] A JVM enxerga o limite do container
>
> Mas, por padrão, usa só 25% dele para a heap. Com `MaxRAMPercentage=75`, sobra um quarto para o resto: threads, metaspace e buffers.

## C++

```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM debian:13 AS build
RUN apt-get update && apt-get install -y --no-install-recommends g++ cmake make
WORKDIR /src
COPY . .
RUN cmake -B build -DCMAKE_BUILD_TYPE=Release && cmake --build build -j

FROM debian:13-slim
RUN apt-get update && apt-get install -y --no-install-recommends libstdc++6 \
    && rm -rf /var/lib/apt/lists/*
COPY --from=build /src/build/api /usr/local/bin/api
USER 1001
ENTRYPOINT ["api"]
```

Use a **mesma** distribuição nos dois estágios. Se o binário reclamar de uma biblioteca, veja quais ele pede com `ldd build/api`.

| | Imagem final | Tem shell? |
| --- | --- | --- |
| Go | Poucos MB, quase só o binário | Não |
| Java | Centenas de MB, por causa do JRE | Sim |
| C++ | Base slim mais o binário | Sim |
