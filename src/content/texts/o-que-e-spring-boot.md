> [!definicao]
>
> O **Spring** é uma base para sistemas em Java: ele cria os objetos, liga uns aos outros e cuida da web, do banco e da segurança. O **Spring Boot** é o Spring **já montado**, com escolhas prontas, para você começar em minutos.

> [!analogia] A cesta de piquenique pronta
>
> No mercado há de tudo: pão, queijo, toalha, copo, abridor. O Spring é esse mercado. Dá para fazer qualquer piquenique, **se** você souber o que combina com o quê. O Spring Boot é a **cesta pronta**, na porta: “piquenique para quatro”. Já vem com o abridor, que todo mundo esquece. E, se você trouxer a sua própria toalha, eles tiram a que estava lá.

```animacao
cesta-de-piquenique-java
```

## Um site em um arquivo

```java src/main/java/cantina/CantinaApplication.java
package cantina;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class CantinaApplication {
    public static void main(String[] args) {
        SpringApplication.run(CantinaApplication.class, args);
    }
}
```

```java src/main/java/cantina/Cardapio.java
package cantina;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
class Cardapio {

    record Prato(String nome, int minutos) { }

    @GetMapping("/pratos/{nome}")
    Prato buscar(@PathVariable String nome) {
        return new Prato(nome, 10);
    }
}
```

O primeiro arquivo é sempre igual. O segundo é o seu. Abra o programa e pergunte:

```bash
./mvnw spring-boot:run
curl localhost:8080/pratos/bolo
```

```text saída
{"nome":"bolo","minutos":10}
```

Compare com o [servidor feito à mão](/conceitos/servidor-http-sem-framework-em-java). O `record` virou JSON sozinho. O nome saiu do endereço sozinho. A porta, as threads, o 404: tudo veio na cesta.

## O que ele contou ao abrir

```text saída
INFO CantinaApplication : Starting CantinaApplication using Java 25.0.5.1
INFO TomcatWebServer : Tomcat started on port 8080 (http) with context path '/'
INFO CantinaApplication : Started CantinaApplication in 1.25 seconds
```

Repare: há um **Tomcat** dentro. Você não instalou nada.

## O que é cada nome

| Nome | O que faz |
| --- | --- |
| **Spring Framework** | O núcleo: cria e liga os objetos |
| **Spring MVC** | Recebe pedidos da web |
| **Spring Boot** | Junta tudo, com escolhas prontas e um servidor dentro |
| **Spring Data** | Fala com bancos |
| **Spring Security** | Login e permissões |
| **Spring Cloud** | Vários serviços conversando |

É normal confundir no começo. Quando alguém diz “eu uso Spring”, quase sempre quer dizer Spring Boot com alguns dos outros.

## As três ideias do Boot

1. **Starters.** Uma dependência que traz um conjunto que combina. `spring-boot-starter-webmvc` traz o servidor, o JSON e a web, nas versões certas
2. **Autoconfiguração.** Ele olha o que há no projeto e configura. Achou o driver do PostgreSQL? Prepara a conexão
3. **Um arquivo só.** O resultado é um `.jar` que roda com `java -jar`

## O que ele não faz

Ele não organiza o **seu** código, nem ensina a modelar. Um sistema bagunçado em Spring Boot continua bagunçado, só que abre rápido. É por isso que este curso ensinou a linguagem antes, e ensina arquitetura depois.

- [ ] Sei dizer o que é Spring e o que é Boot
- [ ] Rodei um projeto na minha máquina
- [ ] Olhei o log de abertura inteiro uma vez

> [!nao] Que versão
>
> Este curso usa o **Spring Boot 4**, que pede Java 17 ou mais novo. Na internet, há muito material da versão 2. Se aparecer `javax` no import, procure um mais recente.

> [!atencao] Decorar anotações
>
> Há dezenas, e a vontade é copiar. Aprenda uma por vez, perguntando “o que muda se eu tirar esta?”. Tire, rode, e veja.
