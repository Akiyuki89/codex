> [!definicao]
>
> **WebFlux** é a parte do Spring para programas **reativos**. Em vez de uma thread esperar cada resposta, você descreve o que fazer **quando** ela chegar. **Mono** é a promessa de um valor, e **Flux**, a de vários, um depois do outro.

> [!analogia] O malabarista
>
> Ele tem duas mãos e cinco bolas. Como? Nenhuma mão **segura** uma bola. Ela toca, joga para cima e já cuida da próxima. Enquanto a bola está no ar, as mãos estão livres. É bonito e rende muito. Mas experimente pedir que ele segure uma bola “só um pouquinho”, para amarrar o sapato: **todas** as outras caem.

```animacao
malabarista-java
```

## Uma receita, e não um resultado

```java src/main/java/cantina/Receita.java
package cantina;

import reactor.core.publisher.*;

class Receita {
    public static void main(String[] args) {
        Mono<String> cafe = Mono.fromSupplier(() -> {
            System.out.println("(moendo o café)");
            return "café";
        }).map(String::toUpperCase);

        System.out.println("receita pronta");
        cafe.subscribe(c -> System.out.println("chegou: " + c));

        Flux.just("pão", "bolo", "suco", "torta")
            .filter(p -> p.length() == 4)
            .map(p -> p + "!")
            .subscribe(System.out::println);
    }
}
```

Rodando com `java src/main/java/cantina/Receita.java`:

```text saída
receita pronta
(moendo o café)
chegou: CAFÉ
bolo!
suco!
```

A frase “receita pronta” saiu **antes** de moer o café. Montar a corrente não faz nada. Ela só roda quando alguém se inscreve, com `subscribe`. No WebFlux, quem se inscreve é o próprio Spring.

Se você já conhece os [Streams](/conceitos/o-que-e-um-stream-em-java), os nomes são familiares. A diferença é que aqui os valores podem **demorar** para chegar.

## Na web

```java src/main/java/cantina/PainelController.java
package cantina;

import java.time.Duration;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.*;

@RestController
class PainelController {

    private Mono<String> cozinha() { return Mono.just("2 na fila").delayElement(Duration.ofMillis(400)); }
    private Mono<String> caixa()   { return Mono.just("R$ 340").delayElement(Duration.ofMillis(400)); }

    @GetMapping("/painel")
    Mono<String> painel() {
        return Mono.zip(cozinha(), caixa(), (c, x) -> c + ", " + x);
    }

    @GetMapping(path = "/contagem", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<Integer> contagem() {
        return Flux.range(1, 3).delayElements(Duration.ofMillis(100));
    }
}
```

O `zip` começa as duas buscas juntas e espera ambas:

```text saída
2 na fila, R$ 340
menos de 700 ms, com duas esperas de 400
data: 1
data: 2
data: 3
```

## A bola que alguém segurou

O WebFlux trabalha com **poucas** threads, perto do número de núcleos da máquina. Se uma delas parar, todos os pedidos que dependiam dela param junto. É proibido, dentro dele:

- `Thread.sleep`
- JDBC e JPA, que esperam o banco
- `.block()`
- Qualquer biblioteca que faça a thread esperar

Para bancos, existe o **R2DBC**, com menos recursos que o JPA. Ou seja: ou o programa **inteiro** é reativo, ou não vale a pena.

## Quem recebe dita o ritmo

Aqui está o que o WebFlux tem de único. Se o banco manda mil linhas por segundo e o celular só aguenta dez, o celular avisa: “me mande dez”. Isso se chama *backpressure*. Sem ele, as linhas se acumulariam na memória do servidor.

## Vale a pena hoje?

Até 2023, o reativo era **a** saída para atender dezenas de milhares de conexões. Com as [threads virtuais](/conceitos/threads-virtuais), o código comum chega lá, e continua fácil de ler.

| Situação | Escolha |
| --- | --- |
| API com banco de dados | Spring MVC com threads virtuais |
| Fluxo contínuo, com controle de ritmo | **WebFlux** |
| Porteiro de APIs (*gateway*) | **WebFlux** ou MVC |
| O time nunca usou | Spring MVC |
| O sistema já é reativo e funciona | Deixe como está |

- [ ] Tenho um motivo que as threads virtuais não resolvem
- [ ] Nenhuma biblioteca do projeto bloqueia
- [ ] O time sabe depurar uma corrente reativa

> [!nao] Descobrir quem bloqueia
>
> O **BlockHound** é um agente que lança uma exceção quando alguém bloqueia uma thread que não devia. Use nos testes.

> [!atencao] Chamar um Mono e não devolver
>
> `enviarEmail(pedido);` em uma linha solta monta a receita e joga fora. O e-mail **não sai**, e não há erro. Toda corrente precisa ser devolvida ou encadeada.
