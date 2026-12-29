> [!definicao]
>
> Um **aspecto** é um código que roda **em volta** de outros métodos: antes, depois, ou os dois. Serve para tarefas que se repetem em muitos lugares e não fazem parte da regra, como medir tempo e registrar acessos.

> [!analogia] O cronometrista da piscina
>
> São trinta nadadores. Nenhum deles **carrega** um cronômetro. Na borda há uma pessoa que aperta o botão na largada e na chegada, para todos. O nadador só nada. Quer medir mais uma prova? Avise o cronometrista, e não os nadadores. Só há uma falha: se o nadador treina em casa, na própria banheira, **ninguém** marca o tempo.

```animacao
cronometrista-da-piscina-java
```

## Uma etiqueta sua

Queremos medir alguns métodos. Em vez de escrever o cronômetro em cada um, criamos uma etiqueta:

```java src/main/java/cantina/Medir.java
package cantina;

import java.lang.annotation.*;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@interface Medir { }
```

E o cronometrista, que vigia quem a usa:

```java src/main/java/cantina/Cronometrista.java
package cantina;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

@Aspect
@Component
class Cronometrista {

    @Around("@annotation(cantina.Medir)")
    Object marcar(ProceedingJoinPoint nadador) throws Throwable {
        long inicio = System.nanoTime();
        try {
            return nadador.proceed();           // pode nadar
        } finally {
            long ms = (System.nanoTime() - inicio) / 1_000_000;
            System.out.println("> " + nadador.getSignature().getName() + (ms >= 100 ? " foi lento" : " foi rápido"));
        }
    }
}
```

`@Around` quer dizer “em volta”. O texto entre aspas diz **de quem**: todo método com a etiqueta `@Medir`. O `proceed()` chama o método de verdade. Se você esquecer dele, o método **nunca roda**.

```java src/main/java/cantina/Cozinha.java
package cantina;

import org.springframework.stereotype.Service;

@Service
class Cozinha {

    @Medir
    String cafe() { return "café"; }

    @Medir
    String bolo() throws InterruptedException {
        Thread.sleep(150);
        return "bolo";
    }

    String lanche() throws InterruptedException {
        return cafe() + " e " + bolo();      // chamadas de dentro
    }
}
```

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private final Cozinha cozinha;
    AoAbrir(Cozinha cozinha) { this.cozinha = cozinha; }

    @Override
    public void run(String... args) throws Exception {
        cozinha.cafe();
        cozinha.bolo();
        System.out.println("> agora o lanche completo:");
        System.out.println("> " + cozinha.lanche());
        System.out.println("> classe de verdade? " + (cozinha.getClass() == Cozinha.class));
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
> cafe foi rápido
> bolo foi lento
> agora o lanche completo:
> café e bolo
> classe de verdade? false
```

## O embrulho

Olhe a última linha. O objeto que o `AoAbrir` recebeu **não** é a `Cozinha` pura. É um **proxy**, um embrulho que o Spring criou em volta:

**O caminho de uma chamada de fora**

```fluxo
AoAbrir -> embrulho -> cronometrista -> Cozinha de verdade
```

E isso explica o mistério do meio: no `lanche`, **nada foi medido**. Ele chamou `cafe()` e `bolo()` de **dentro** da própria cozinha, sem passar pelo embrulho. É o nadador na banheira de casa.

Guarde bem, porque a mesma regra vale para `@Transactional`, `@Cacheable` e `@Async`. Todas são aspectos. Chamar um método `@Transactional` de outro método da **mesma classe** não abre transação, e ninguém avisa. A cura é pôr o método em **outra** classe.

## O que o embrulho não alcança

| Situação | Funciona? |
| --- | --- |
| Método chamado por outro bean | Sim |
| Método chamado de dentro da mesma classe | **Não** |
| Método `private` ou `final` | **Não** |
| Objeto criado com `new` | **Não** |

## Quando usar

**Bom:** medir, registrar acesso, conferir permissão, tentar de novo. São coisas **iguais** em volta de muitos métodos.

**Ruim:** regra de negócio. Um desconto aplicado por um aspecto não aparece no código do pedido. A próxima pessoa vai passar horas tentando entender de onde veio.

Antes de escrever um, veja se já existe. Para medir, o Boot tem o `@Timed` e o `@Observed`. Para tentar de novo, o `@Retryable`.

- [ ] A tarefa não faz parte da regra
- [ ] A etiqueta no método deixa claro que algo acontece
- [ ] O aspecto chama `proceed()` e devolve o resultado
- [ ] Ninguém depende dele em chamadas internas

> [!nao] A dependência
>
> No Spring Boot 4, é a `spring-boot-starter-aspectj`. Antes, ela se chamava `spring-boot-starter-aop`.

> [!atencao] Vigiar pacotes inteiros
>
> `execution(* cantina..*(..))` pega **todos** os métodos. O log vira uma enxurrada, e o programa fica lento. Prefira uma etiqueta: quem lê o método sabe que ele é vigiado.
