> [!definicao]
>
> Um projeto com **vários módulos** é um só repositório dividido em partes que compilam **separadas**. Cada parte declara de quais outras depende, e só enxerga essas.

> [!analogia] As portas do submarino
>
> Um submarino é dividido em compartimentos, com portas de aço entre eles. Entrou água em um? Fecha-se a porta, e o resto segue. Pastas são **linhas pintadas no chão**: mostram a divisão, e qualquer um passa por cima. Módulos são as portas de aço. Dão mais trabalho para ir de um lado ao outro. Em um barquinho a remo, seriam ridículas.

```animacao
portas-do-submarino-java
```

## Três módulos

```arvore
cantina/
  settings.gradle.kts
  dominio/
    build.gradle.kts
    src/main/java/cantina/dominio/Pedido.java
  aplicacao/
    build.gradle.kts
    src/main/java/cantina/aplicacao/FecharPedido.java
  app/
    build.gradle.kts
    src/main/java/cantina/app/Principal.java
```

A lista das partes fica na raiz:

```kotlin settings.gradle.kts
rootProject.name = "cantina"
include("dominio", "aplicacao", "app")
```

E cada uma diz do que precisa:

```kotlin dominio/build.gradle.kts
plugins { `java-library` }
```

```kotlin aplicacao/build.gradle.kts
plugins { `java-library` }

dependencies {
    api(project(":dominio"))
}
```

```kotlin app/build.gradle.kts
plugins { application }

repositories { mavenCentral() }

dependencies {
    implementation(project(":aplicacao"))
    implementation("org.slf4j:slf4j-api:2.0.20")
    runtimeOnly("org.slf4j:slf4j-simple:2.0.20")
}

application { mainClass = "cantina.app.Principal" }
```

Leia o `dominio/build.gradle.kts` de novo. Está **vazio**. É a frase mais forte deste projeto: o domínio não depende de nada.

`api` quer dizer “quem me usa também enxerga isto”. Com `implementation`, não enxergaria.

## Rodar

```text saída
> Task :dominio:compileJava
> Task :aplicacao:compileJava
> Task :app:compileJava
> Task :app:run
[main] INFO cantina - pedido 41 fechado
```

O Gradle leu as dependências e escolheu a **ordem** sozinho: domínio, aplicação, app.

## A porta de aço

Alguém, com pressa, põe um log no domínio. A biblioteca existe no projeto, no módulo `app`:

```text saída
src/main/java/cantina/dominio/Pedido.java:3: error: package org.slf4j does not exist
BUILD FAILED
```

Não é um aviso, nem um teste que alguém pode desligar. **Não compila.** Para passar, a pessoa teria de abrir o `build.gradle.kts` do domínio e escrever a dependência, e isso aparece na revisão.

## O outro ganho: tempo

Mudou só o `app`? O domínio e a aplicação não são recompilados nem testados de novo. Em um projeto grande, é a diferença entre dez segundos e cinco minutos.

## Como dividir

| Divisão | Bom para |
| --- | --- |
| Por camada: `dominio`, `aplicacao`, `app` | Um sistema só, com regras fortes |
| Por assunto: `pedidos`, `estoque`, `app` | Sistemas grandes, várias equipes |
| Assunto e camada: `pedidos-dominio`... | Quase sempre, exagero |

Comece com **pastas**. Passe a módulos quando as pastas forem desrespeitadas ou o build ficar lento.

Configuração repetida entre os módulos, como a versão do Java, vai em um *convention plugin*, na pasta `buildSrc` ou em um build incluído.

- [ ] O build do domínio não tem dependências de fora
- [ ] Nenhum módulo depende em círculo
- [ ] Uso `implementation`, e `api` só quando preciso
- [ ] Há menos módulos que pessoas na equipe

> [!nao] No Maven também
>
> A ideia é igual, com `<modules>` no `pom.xml` da raiz. O Gradle distingue `api` de `implementation`. No Maven, o que você declara vaza para quem o usa.

> [!atencao] O módulo comum
>
> `comum` começa com duas classes e vira o depósito de tudo. Todos dependem dele, e mexer ali recompila o mundo. Se precisar de um, mantenha-o minúsculo.
