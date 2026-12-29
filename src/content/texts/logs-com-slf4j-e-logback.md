> [!definicao]
>
> **Log** é a anotação que o programa faz do que acontece com ele, com data e importância. O **SLF4J** é a forma padrão de **escrever** essas linhas em Java. O **Logback** é quem as recebe e decide **para onde** vão.

> [!analogia] O livro de ocorrências da portaria
>
> O porteiro anota: “22h10, entrega no 304”. “23h40, portão travou, chamei o técnico”. Quase ninguém lê. Na semana em que some uma bicicleta, o livro vira a coisa mais importante do prédio. Se estiver escrito “tudo normal” em todas as linhas, não ajuda. Se anotar cada pessoa que piscou, ninguém acha nada. E um bom porteiro **não** escreve ali a senha do cofre.

```animacao
livro-da-portaria-java
```

## Por que não `IO.println`

Serve para aprender. No servidor, falta tudo: hora, quem escreveu, importância, e um jeito de desligar. O SLF4J dá isso:

```java src/Caixa.java
import org.slf4j.*;

class Caixa {
    private static final Logger log = LoggerFactory.getLogger(Caixa.class);

    static void cobrar(int pedido, int centavos) {
        log.debug("conferindo o pedido {}", pedido);
        if (centavos > 50_000) log.warn("pedido {} com valor alto: {} centavos", pedido, centavos);
        try {
            if (centavos <= 0) throw new IllegalArgumentException("valor inválido: " + centavos);
            log.info("pedido {} cobrado", pedido);
        } catch (IllegalArgumentException e) {
            log.error("não consegui cobrar o pedido {}", pedido, e);
        }
    }

    public static void main(String[] args) { cobrar(7, 1250); cobrar(8, 90_000); cobrar(9, 0); }
}
```

```xml src/logback.xml
<configuration>
  <appender name="TELA" class="ch.qos.logback.core.ConsoleAppender">
    <encoder><pattern>%d{HH:mm:ss} %-5level %logger - %msg%n%ex{2}</pattern></encoder>
  </appender>
  <root level="${NIVEL:-INFO}"><appender-ref ref="TELA"/></root>
</configuration>
```

O resultado:

```text saída
13:20:22 INFO  Caixa - pedido 7 cobrado
13:20:22 WARN  Caixa - pedido 8 com valor alto: 90000 centavos
13:20:22 INFO  Caixa - pedido 8 cobrado
13:20:22 ERROR Caixa - não consegui cobrar o pedido 9
java.lang.IllegalArgumentException: valor inválido: 0
	at Caixa.cobrar(Caixa.java:10)
	at Caixa.main(Caixa.java:17)
```

As chaves `{}` são o lugar dos valores. Na linha do erro, a exceção vai **depois** deles, sem chave: o SLF4J percebe e imprime a pilha.

A linha de `debug` não apareceu. O nível configurado é `INFO`, e só passa quem é igual ou mais grave. Mudando uma variável, sem recompilar:

```text saída
13:20:22 DEBUG Caixa - conferindo o pedido 7
13:20:22 INFO  Caixa - pedido 7 cobrado
13:20:22 DEBUG Caixa - conferindo o pedido 8
```

## Que nível usar

| Nível | Quando | Exemplo |
| --- | --- | --- |
| `ERROR` | Algo falhou, e alguém precisa olhar | O pagamento não respondeu |
| `WARN` | Estranho, mas seguiu | Tentou duas vezes e conseguiu |
| `INFO` | O que o negócio fez | Pedido 7 fechado |
| `DEBUG` | O passo a passo, ligado só para investigar | Consultei a tabela de fretes |
| `TRACE` | Quase cada linha | Raramente |

A regra que mais ajuda: se ninguém vai fazer nada a respeito, **não é** `ERROR`. Cliente que errou a senha é `INFO`.

## O sinal de mais custa

```java
log.debug("pedido " + pedido);     // monta o texto mesmo com o debug desligado
log.debug("pedido {}", pedido);    // só monta se for escrever
```

Com o `debug` desligado, mil chamadas de cada:

```text saída
com +:  o texto do pedido foi montado 1000 vezes
com {}: o texto do pedido foi montado 0 vezes
```

## No Spring Boot

Já vem tudo pronto, com um formato legível. Você só ajusta níveis:

```yaml
logging:
  level:
    root: info
    cantina: debug
    org.hibernate.SQL: debug
```

E escreva na **tela**. Em contêiner, é a plataforma que recolhe, guarda e apaga. Arquivo dentro do contêiner some com ele, ou enche o disco.

## O que não escrever

- Senha, token, número de cartão, CPF inteiro. Log é copiado para muitos lugares, e muita gente lê
- O objeto inteiro (`log.info("{}", cliente)`): um dia alguém acrescenta um campo secreto nele
- Texto do usuário com quebra de linha, sem cuidado: veja [Log4Shell e o que ele ensinou](/conceitos/log4shell)

- [ ] Cada linha de erro diz **qual** pedido, e não só “erro”
- [ ] A exceção é registrada uma vez, em um lugar só
- [ ] Nenhum dado secreto aparece
- [ ] Consigo ligar o `debug` sem publicar de novo

> [!nao] Uma tomada, vários aparelhos
>
> SLF4J é a tomada: o seu código só conhece ela. O aparelho pode ser Logback, Log4j 2 ou outro. Se o programa disser que não achou *provider*, falta o aparelho no projeto.

> [!atencao] Registrar e lançar
>
> `log.error(...)` e em seguida `throw e`: cada camada faz igual, e um erro vira cinco pilhas no log. Ou trate e registre, ou deixe passar.
