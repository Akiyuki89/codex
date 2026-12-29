> [!definicao]
>
> Um **bean** é um objeto que o **Spring criou** e guarda em uma coleção chamada **contexto**. Quando alguém pede, ele entrega dali.

> [!analogia] O quadro de ferramentas
>
> Na parede da oficina há um quadro com o **contorno** de cada ferramenta desenhado. O martelo tem o seu lugar, a chave também. Precisou? Está ali. Quem pendurou foi o dono, de manhã, antes de abrir. Se houver **dois** martelos no mesmo contorno, o ajudante pergunta: “qual?”. E, se a ferramenta foi comprada pronta e não tem etiqueta, alguém precisa pendurá-la à mão.

```animacao
quadro-de-ferramentas-java
```

## Jeito 1: a etiqueta na classe

Para as **suas** classes:

```java src/main/java/cantina/Caixa.java
package cantina;

import java.time.Clock;
import java.time.LocalTime;
import org.springframework.stereotype.Service;

@Service
class Caixa {
    private final Clock relogio;

    Caixa(Clock relogio) { this.relogio = relogio; }

    boolean aberto() {
        int hora = LocalTime.now(relogio).getHour();
        return hora >= 7 && hora < 19;
    }
}
```

São quatro etiquetas que fazem quase o mesmo:

| Etiqueta | Diz que a classe |
| --- | --- |
| `@Component` | É um bean, e só |
| `@Service` | Tem regras do negócio |
| `@Repository` | Fala com o banco. Também traduz erros do banco |
| `@Controller`, `@RestController` | Atende a web |

## Jeito 2: um método que cria

O `Clock` é do Java. Você não pode abrir o arquivo dele e pôr uma etiqueta. Então escreve um método que o cria, em uma classe de **configuração**:

```java src/main/java/cantina/Configuracao.java
package cantina;

import java.time.*;
import org.springframework.context.annotation.*;

@Configuration
class Configuracao {

    @Bean
    Clock relogio() {
        return Clock.fixed(Instant.parse("2026-12-29T15:00:00Z"), ZoneId.of("America/Sao_Paulo"));
    }
}
```

O nome do método vira o nome do bean. Usamos um relógio **parado** ao meio-dia, para o exemplo dar sempre o mesmo resultado. No seu projeto, seria `Clock.systemDefaultZone()`.

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private final Caixa caixa;
    private final ApplicationContext contexto;

    AoAbrir(Caixa caixa, ApplicationContext contexto) {
        this.caixa = caixa;
        this.contexto = contexto;
    }

    @Override
    public void run(String... args) {
        System.out.println("> caixa aberto? " + caixa.aberto());
        System.out.println("> o contexto tem 'relogio'? " + contexto.containsBean("relogio"));
        System.out.println("> mais de 50 beans no total? " + (contexto.getBeanDefinitionCount() > 50));
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
> caixa aberto? true
> o contexto tem 'relogio'? true
> mais de 50 beans no total? true
```

Mais de cinquenta, e você escreveu quatro. O resto é do próprio Spring.

## Dois que servem

Suponha dois jeitos de cobrar:

```java
@Component("pix")    class Pix    implements Cobranca { ... }
@Component("cartao") class Cartao implements Cobranca { ... }
```

Quem pedir uma `Cobranca` recebe o erro `expected single matching bean but found 2`. Três saídas:

```java
@Primary @Component class Pix ...                     // 1. este é o padrão

Loja(@Qualifier("cartao") Cobranca cobranca)          // 2. quero este

Loja(Map<String, Cobranca> todas)                     // 3. me dê todos, pelo nome
```

A terceira é ótima quando a escolha depende do pedido: `todas.get("pix").cobrar(...)`. Para um tipo novo, basta criar a classe.

## Qual dos dois jeitos

- Classe **sua**, uma só configuração: `@Component` e as irmãs
- Classe de **biblioteca**, ou que precisa de contas para ser criada: `@Bean`
- Regra de negócio que você quer longe do Spring: classe comum, e um `@Bean` que a cria

- [ ] Cada etiqueta diz o papel da classe
- [ ] Os `@Bean` estão agrupados por assunto
- [ ] Nenhum bean é um dado, como `Produto`

> [!nao] O nome bean
>
> Vem de “grão”, na brincadeira com o café do Java. Não procure um sentido mais profundo.

> [!atencao] Chamar new em uma classe com etiqueta
>
> `new Caixa(...)` cria um objeto comum, que o Spring **não conhece**. Nada do que depende dele funciona ali: transação, cache, configuração.
