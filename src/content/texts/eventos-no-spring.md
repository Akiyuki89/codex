> [!definicao]
>
> Um **evento** é um objeto que diz “isto aconteceu”. Uma parte do programa o **publica**, e outras, que se inscreveram, **escutam** e reagem. Tudo dentro do mesmo programa.

> [!analogia] O sino da escola
>
> O sino toca. A professora fecha o livro, a cantina abre a janela, o porteiro destranca o portão. O sino **não sabe** de nada disso. Ele não tem uma lista de tarefas. Se amanhã a biblioteca também quiser abrir no recreio, ninguém mexe no sino: a bibliotecária passa a prestar atenção nele. Mas atenção: quem chegou depois do toque **não ouviu**.

```animacao
sino-da-escola-java
```

## Sem eventos

```java
void fechar(Pedido p) {
    pedidos.gravar(p);
    estoque.baixar(p);
    avisos.enviar(p);
    pontos.somar(p);      // e na semana que vem, mais um
}
```

A classe de pedidos conhece todo mundo. Cada novidade mexe nela.

## O sino

O evento é um `record`, com nome de coisa que **já aconteceu**:

```java src/main/java/cantina/PedidoFechado.java
package cantina;

record PedidoFechado(int numero, String cliente) { }
```

```java src/main/java/cantina/Pedidos.java
package cantina;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@Service
class Pedidos {
    private final ApplicationEventPublisher sino;

    Pedidos(ApplicationEventPublisher sino) { this.sino = sino; }

    void fechar(int numero, String cliente) {
        System.out.println("> pedido " + numero + " gravado");
        sino.publishEvent(new PedidoFechado(numero, cliente));
        System.out.println("> fechar terminou");
    }
}
```

## Quem escuta

```java src/main/java/cantina/Ouvintes.java
package cantina;

import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
class Estoque {
    @Order(1)
    @EventListener
    void aoFechar(PedidoFechado e) { System.out.println(">   estoque: baixei o pedido " + e.numero()); }
}

@Component
class Pontos {
    @Order(2)
    @EventListener
    void aoFechar(PedidoFechado e) { System.out.println(">   pontos: +10 para " + e.cliente()); }
}
```

O Spring olha o **tipo do parâmetro**. Todo método com `@EventListener` que recebe um `PedidoFechado` é chamado.

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private final Pedidos pedidos;
    AoAbrir(Pedidos pedidos) { this.pedidos = pedidos; }

    @Override
    public void run(String... args) { pedidos.fechar(41, "Bia"); }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
> pedido 41 gravado
>   estoque: baixei o pedido 41
>   pontos: +10 para Bia
> fechar terminou
```

A ordem revela algo importante: o `publishEvent` **esperou** os dois ouvintes. Não há nada em segundo plano. Se um deles demorar três segundos, o pedido demora três segundos. Se um deles lançar uma exceção, ela **volta** para o `fechar`.

## Depois que o banco confirmar

Imagine que o ouvinte manda um e-mail, e logo depois a transação falha e é desfeita. O cliente recebeu “pedido confirmado” de um pedido que **não existe**.

Para isso há outra etiqueta:

```java
@TransactionalEventListener   // só depois do commit
void aoFechar(PedidoFechado e) { avisos.enviar(...); }
```

Se a transação for desfeita, o ouvinte não é chamado. Junte com `@Async` se o trabalho puder acontecer em outra thread, sem prender a resposta.

| | `@EventListener` | `@TransactionalEventListener` |
| --- | --- | --- |
| Quando roda | Na hora | Depois do `commit` |
| Um erro nele | Pode desfazer tudo | Não desfaz mais nada |
| Use para | Mudar dados junto com o pedido | E-mail, aviso, outro sistema |

## O limite

Entre o `commit` e o ouvinte, o programa pode **cair**. O pedido está gravado, e o e-mail nunca sai. Ninguém fica sabendo.

Para avisos que podem faltar, tudo bem. Para o que não pode, o evento precisa ser **gravado no banco**, junto com o pedido, e enviado depois. Esse padrão se chama *outbox*, e tem um artigo próprio neste curso. O **Spring Modulith** faz isso com pouca configuração.

- [ ] O nome do evento está no passado
- [ ] Ele leva só o necessário, e é imutável
- [ ] O que sai do sistema espera o `commit`
- [ ] O que não pode se perder está gravado

> [!nao] Eventos do próprio Spring
>
> Ele também toca sinos. `ApplicationReadyEvent` avisa que o programa está pronto para receber pedidos. É um bom lugar para esquentar um cache.

> [!atencao] Evento para tudo
>
> Se A publica, B ouve e publica, C ouve e publica, ninguém mais consegue seguir a história lendo o código. Quando um passo **precisa** do outro, chame o método.
