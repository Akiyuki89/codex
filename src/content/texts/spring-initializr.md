> [!definicao]
>
> O **Spring Initializr** é uma página, a [start.spring.io](https://start.spring.io), que **monta um projeto vazio** com as peças que você marcar. O IntelliJ e o VS Code têm a mesma tela dentro deles.

> [!analogia] O totem da lanchonete
>
> Na lanchonete, você toca na tela: pão, carne, queijo, sem cebola. Confere e confirma. A bandeja sai com **o que combina**, na ordem certa. Ninguém entrega o pão de um fornecedor e um hambúrguer que não cabe nele. E você pode voltar à tela para acrescentar uma batata depois. Só não peça o cardápio inteiro: metade vai esfriar na mesa.

```animacao
totem-da-lanchonete-java
```

## O que marcar

| Campo | Escolha |
| --- | --- |
| Project | **Maven** |
| Language | Java |
| Spring Boot | A que já vem marcada. Nada com `SNAPSHOT` ou `RC` |
| Group | O nome da empresa ao contrário, como `br.com.cantina` |
| Artifact | O nome do projeto |
| Packaging | **Jar** |
| Java | A LTS que você usa |
| Dependencies | **Spring Web**, para começar |

Baixe, descompacte e abra a pasta no editor.

## O que veio no zip

```arvore
cantina/
├── mvnw                 # o Maven, sem precisar instalar
├── mvnw.cmd             # o mesmo, para Windows
├── pom.xml              # as peças do projeto
└── src/
    ├── main/
    │   ├── java/
    │   │   └── cantina/
    │   │       └── CantinaApplication.java
    │   └── resources/
    │       └── application.properties
    └── test/
        └── java/
```

O `mvnw` baixa o Maven na versão certa na primeira vez. Quem recebe o projeto só precisa do Java.

## O pom que ele escreveu

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.1</version>
</parent>

<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
</dependencies>
```

A dependência está **sem versão**. É o `parent` que sabe quais versões foram testadas juntas. Para atualizar tudo, muda-se **um** número.

Na versão 4, o antigo `spring-boot-starter-web` passou a se chamar `spring-boot-starter-webmvc`. O nome velho ainda funciona, mas está de saída.

## Pelo terminal

A mesma página responde a comandos:

```bash
curl https://start.spring.io/starter.zip \
  -d type=maven-project -d javaVersion=25 \
  -d dependencies=web,validation \
  -d artifactId=cantina -o cantina.zip
```

## Rodar e empacotar

| Comando | Faz |
| --- | --- |
| `./mvnw spring-boot:run` | Roda, para desenvolver |
| `./mvnw test` | Roda os testes |
| `./mvnw package` | Gera o `.jar` em `target/` |
| `java -jar target/cantina-0.0.1-SNAPSHOT.jar` | Roda como em produção |

No Windows, use `mvnw.cmd`.

## A classe principal fica em cima

O Spring procura as suas classes **na pasta da principal e abaixo dela**. Se `CantinaApplication` está em `cantina`, ele acha `cantina.pedido` e `cantina.produto`. Não acha `loja.cliente`.

O sintoma é estranho: compila, abre, e o endereço responde 404. A classe existe, mas o Spring nunca a viu.

- [ ] Marquei só o que vou usar esta semana
- [ ] A classe principal está na pasta de cima
- [ ] Rodei `./mvnw test` antes de mexer em nada
- [ ] Fiz o primeiro commit com o projeto vazio

> [!nao] Acrescentar depois
>
> Volte à página, marque a peça nova e clique em *Explore*. Ela mostra o `pom.xml`, e você copia só o trecho que falta.

> [!atencao] Marcar “por garantia”
>
> Se você marca *Spring Data JPA* sem ter banco, o programa **não abre**: ele tenta se conectar e não acha onde. Se marca *Security*, toda página pede senha. Cada peça muda o comportamento.
