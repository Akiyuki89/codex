> [!definicao]
>
> O **escopo** de um bean diz **quantos** objetos existem e por quanto tempo vivem. O padrão é o **singleton**: um só, do começo ao fim do programa, usado por todos os pedidos.

> [!analogia] O bebedouro e o copo descartável
>
> A escola tem **um** bebedouro no corredor. Todos usam o mesmo, e ninguém deixa nada dentro. O **copo** é outra história: cada um pega o seu e joga fora. Ninguém compra um bebedouro por aluno. E ninguém divide o copo. O erro que mais acontece no Spring é escrever o nome da Bia no **bebedouro**.

```animacao
bebedouro-e-copo-java
```

## Um só, de verdade

```java src/main/java/cantina/Bebedouro.java
package cantina;

import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.web.bind.annotation.*;

@RestController
class Bebedouro {
    private String nome;                                     // ERRADO: dado de um pedido
    private final AtomicInteger copos = new AtomicInteger();  // certo: é de todos, e é seguro

    @GetMapping("/errado")
    String errado(@RequestParam String quem) throws InterruptedException {
        nome = quem;
        Thread.sleep(300);          // foi ao banco e voltou
        return "olá, " + nome;
    }

    @GetMapping("/certo")
    String certo(@RequestParam String quem) throws InterruptedException {
        Thread.sleep(300);
        return "olá, " + quem + ", copo " + copos.incrementAndGet();
    }
}
```

Bia e Rui pedem quase juntos:

```bash
curl "localhost:8080/errado?quem=Bia" &
curl "localhost:8080/errado?quem=Rui"
```

```text saída
Bia recebeu: olá, Rui
Rui recebeu: olá, Rui
```

A Bia recebeu o nome do **Rui**. Troque “nome” por “saldo” e veja o tamanho do problema. No seu computador, sozinho, você nunca notaria.

A regra: **em um bean, só entram campos `final`**, que são as dependências, ou objetos feitos para várias threads. O que é do pedido fica em parâmetros e variáveis locais.

## Abrir e fechar

Às vezes, um bean precisa preparar algo ao nascer e arrumar ao morrer:

```java src/main/java/cantina/Cozinha.java
package cantina;

import jakarta.annotation.*;
import org.springframework.stereotype.Component;

@Component
class Cozinha {
    Cozinha() { System.out.println("> 1. fui criada"); }

    @PostConstruct
    void acender() { System.out.println("> 2. acendi o forno"); }

    @PreDestroy
    void apagar() { System.out.println("> 3. apaguei o forno"); }
}
```

Rodando com `java src/main/java/cantina/Cozinha.java`:

```text saída
> 1. fui criada
> 2. acendi o forno
> 3. apaguei o forno
```

O `@PreDestroy` roda quando o programa é encerrado **com calma**. Com `kill -9`, ou se a energia cair, ele não roda. Não confie nele para algo que não pode faltar.

## Os outros escopos

| Escopo | Quantos | Para quê |
| --- | --- | --- |
| `singleton` | Um | Quase tudo |
| `prototype` | Um novo a cada **entrega** | Raro: objetos com estado |
| `request` | Um por pedido da web | Dados do pedido usados em muitas camadas |
| `session` | Um por pessoa conectada | Carrinho em sites com sessão |

Uma surpresa com o `prototype`: se você o injeta em um singleton, ele é entregue **uma vez só**, na criação. Daí em diante, é o mesmo para sempre. Para receber um novo a cada uso, peça um `ObjectProvider<Coisa>` e chame `getObject()`.

## Demora para abrir?

Todos os singletons são criados **ao abrir**. É bom: um erro de configuração aparece na hora, e não no primeiro cliente. Para acelerar durante o desenvolvimento, existe `spring.main.lazy-initialization=true`, que cria só quando alguém pede. Em produção, prefira o padrão.

- [ ] Todos os campos dos meus beans são `final`
- [ ] Nenhum guarda dado de um pedido
- [ ] O que abre recurso tem `@PreDestroy`

> [!nao] Não é o padrão Singleton
>
> Aquele, dos livros, impede que exista mais de um objeto no programa inteiro. Aqui é **um por contexto**, e nada impede você de criar outro com `new` em um teste.

> [!atencao] synchronized no método
>
> Resolve a mistura da Bia com o Rui, e faz todos esperarem em **fila**. O conserto é tirar o campo, e não pôr uma trava.
