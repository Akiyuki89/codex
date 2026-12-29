> [!definicao]
>
> Com **@ConfigurationProperties**, um grupo de valores do `application.yml` vira um **record** do Java. Cada campo tem nome e tipo, e o Spring confere tudo **ao abrir**.

> [!analogia] Os botões do forno
>
> O forno tem um botão com marcas de **150 a 280**. Não há como pôr “quente”. Nem 5000. O botão do tempo tem **minutos** escrito embaixo, e ninguém precisa perguntar se são segundos. Agora imagine um forno em que você escreve em um papelzinho o que quer e enfia por uma fresta. “Uns 20”. Vinte o quê? Só vai descobrir quando o bolo sair.

```animacao
botoes-do-forno-java
```

## Os botões

```java src/main/java/cantina/Forno.java
package cantina;

import jakarta.validation.constraints.*;
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("cantina.forno")
record Forno(
    @Min(150) @Max(280) int temperatura,
    @DefaultValue("40m") Duration tempo,
    @NotEmpty List<String> assados
) { }
```

```yaml src/main/resources/application.yml
cantina:
  forno:
    temperatura: 180
    tempo: 35m
    assados:
      - bolo
      - pão
```

```java src/main/java/cantina/CantinaApplication.java
package cantina;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class CantinaApplication {
    public static void main(String[] args) {
        SpringApplication.run(CantinaApplication.class, args);
    }
}
```

O `@ConfigurationPropertiesScan` manda procurar esses records. Quem precisa, pede no construtor, como qualquer bean:

```java src/main/java/cantina/Cozinha.java
package cantina;

import org.springframework.web.bind.annotation.*;

@RestController
class Cozinha {
    private final Forno forno;

    Cozinha(Forno forno) { this.forno = forno; }

    @GetMapping("/forno")
    String ver() {
        return forno.assados() + " a " + forno.temperatura() + " graus por " + forno.tempo().toMinutes() + " minutos";
    }
}
```

Rodando com `java src/main/java/cantina/Cozinha.java`:

```text saída
[bolo, pão] a 180 graus por 35 minutos
```

O `35m` virou um `Duration`. A lista virou uma `List`. Ninguém converteu nada à mão.

## O valor errado

Alguém digitou um zero a mais:

```bash
java -jar cantina.jar --cantina.forno.temperatura=1800
```

```text saída
Description:

Binding to target cantina.Forno failed:

    Property: cantina.forno.temperatura
    Value: "1800"
    Origin: "cantina.forno.temperatura" from property source "commandLineArgs"
    Reason: must be less than or equal to 280
```

O programa **não abriu**, e disse o campo, o valor e a regra. Compare com descobrir às três da tarde, quando a primeira pessoa usar o forno.

## Comparando com @Value

| | `@Value` | `@ConfigurationProperties` |
| --- | --- | --- |
| Um valor só | Prático | Exagero |
| Grupo de valores | Repetitivo | **Ideal** |
| Conferir limites | Não | Sim |
| Completar no editor | Não | Sim |
| Testar | Precisa do Spring | `new Forno(180, Duration.ofMinutes(35), List.of("bolo"))` |

Para o editor completar os nomes, acrescente o `spring-boot-configuration-processor` como processador de anotações. O Initializr faz isso por você.

## Unidades

Escreva a unidade **no valor**, e nunca deixe a pessoa adivinhar:

| Tipo | No arquivo |
| --- | --- |
| `Duration` | `500ms`, `30s`, `15m`, `2h`, `1d` |
| `DataSize` | `10MB`, `1GB` |
| `LocalDate` | `2027-01-11` |
| `enum` | O nome, em qualquer caixa |

`tempo: 35` sozinho seria lido como 35 **milissegundos**. O bolo sairia bem cru.

- [ ] Cada assunto tem o seu record
- [ ] Todo limite conhecido está anotado
- [ ] Tempos e tamanhos têm unidade
- [ ] Nada de campos opcionais sem padrão

> [!nao] Nomes com traço
>
> No arquivo, escreva `tempo-maximo`. No record, `tempoMaximo`. Na variável de ambiente, `CANTINA_FORNO_TEMPOMAXIMO`. O Spring entende os três como a mesma coisa.

> [!atencao] Um record gigante
>
> `CantinaProperties` com quarenta campos obriga todo mundo a depender de tudo. Divida: `Forno`, `Pagamento`, `Avisos`. Quem usa o forno só recebe o forno.
