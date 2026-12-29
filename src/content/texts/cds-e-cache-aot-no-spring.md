> [!definicao]
>
> **CDS** (*Class Data Sharing*) guarda em um arquivo as classes já lidas e conferidas. O **cache AOT**, do Java 24 em diante, é o passo seguinte: guarda também as ligações entre elas e o que o JIT aprendeu.

> [!analogia] O food truck
>
> Montar uma barraca na feira: tirar as caixas, armar a lona, ligar o gás, achar o avental. Uma hora, **toda** feira. O food truck fez isso **uma vez**, na oficina. Chega, abre a janela e vende. É a mesma comida e a mesma cozinheira. O que mudou foi o que já veio pronto. Só que a cozinha foi feita para **aquele** caminhão: não cabe em outro.

```animacao
food-truck-java
```

## Aplicar no Spring

Vimos o mecanismo em [AOT em Java](/conceitos/aot-em-java). Aqui, o que falta para usá-lo em um projeto real. Três cuidados:

**O jar aberto.** O `.jar` do Spring Boot traz outros dentro dele, e o cache não funciona assim. O próprio Boot o desmonta:

```bash
java -Djarmode=tools -jar cantina.jar extract --destination solto
```

**Um treino que não atende ninguém.** O programa abre, prepara tudo e sai antes de receber a primeira pessoa:

```bash
java -XX:AOTCacheOutput=cantina.aot -Dspring.context.exit=onRefresh -jar cantina.jar
```

**A mesma JVM.** O treino precisa rodar na **mesma** imagem em que o programa vai viver. Por isso, ele fica no Dockerfile, na segunda etapa:

```dockerfile Dockerfile
FROM maven:3-eclipse-temurin-25 AS oficina
WORKDIR /obra
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B package -DskipTests && cp target/*.jar cantina.jar
RUN java -Djarmode=tools -jar cantina.jar extract --destination solto

FROM eclipse-temurin:25-jre-noble
WORKDIR /app
COPY --from=oficina /obra/solto/ ./
RUN java -XX:AOTCacheOutput=cantina.aot -Dspring.context.exit=onRefresh -jar cantina.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:AOTCache=cantina.aot", "-jar", "cantina.jar"]
```

## Quanto rende

Mediana de cinco partidas, com 512 MB e 2 núcleos:

```text saída
um .jar            1,99 s   134 MB
classes soltas     1,82 s   131 MB
com cache AOT      1,04 s   125 MB
```

Quase a metade, sem mudar uma linha de Java. O preço: o arquivo tem 57 MB, e a imagem ficou maior.

## Sem banco no treino

O treino acontece enquanto a imagem é montada, e ali **não há banco**. Se o programa tenta se conectar ao abrir, o treino falha. Desligue o que precisa de rede só nesse momento, com variáveis no próprio comando:

```bash
java -XX:AOTCacheOutput=cantina.aot -Dspring.context.exit=onRefresh \
     -Dspring.flyway.enabled=false \
     -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
     -Dspring.jpa.database=postgresql \
     -jar cantina.jar
```

Se o treino falhar, não invente um banco falso dentro do Dockerfile. Conserte a dependência de rede na partida, que já era um problema.

## AOT do Spring é outra coisa

O nome confunde, porque há **dois**:

| | Quem faz | O que adianta |
| --- | --- | --- |
| Cache AOT | A JVM | Ler e ligar classes |
| AOT do Spring (`spring-boot:process-aot`) | O Spring | Decidir quais beans existirão |

O segundo é obrigatório na [imagem nativa](/conceitos/imagem-nativa-com-graalvm) e opcional na JVM (`-Dspring.aot.enabled=true`). Ele **fixa** decisões na montagem: um perfil que muda beans precisa ser escolhido ali. Os dois podem ser somados.

## Confirmar que foi usado

Se algo não bater, a JVM ignora o arquivo e abre normalmente, sem ganho. Para descobrir:

```bash
java -XX:AOTCache=cantina.aot -XX:AOTMode=on -jar cantina.jar
```

Com `on`, ela **recusa** abrir se o cache não servir. Bom para o teste no pipeline. Em produção, deixe no automático: lento é melhor que parado.

- [ ] O treino roda na mesma imagem final
- [ ] O jar foi aberto antes
- [ ] O pipeline confere que o cache foi aceito
- [ ] A partida ainda é medida com o limite de CPU real

> [!nao] Java mais antigo
>
> Do 13 ao 23, o equivalente é o CDS: `-XX:ArchiveClassesAtExit=cantina.jsa` no treino e `-XX:SharedArchiveFile=cantina.jsa` no uso. Rende menos, e as regras são as mesmas.

> [!atencao] Mudar as opções depois
>
> O cache guarda decisões ligadas a algumas opções da JVM, como o tamanho máximo do heap e o coletor. Treine com as **mesmas** que vai usar no servidor.
