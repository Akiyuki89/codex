> [!definicao]
>
> **Injeção de dependência** é receber pronto o que você precisa, em vez de criar. **Inversão de controle** é o nome da ideia: quem manda montar o programa **não é mais a sua classe**, e sim o Spring.

> [!analogia] A cirurgiã e a instrumentadora
>
> A cirurgiã estende a mão e diz “bisturi”. Ele **aparece** na mão dela. Ela não para a operação para ir ao armário, nem escolhe a marca, nem esteriliza. Alguém preparou tudo antes. Se o hospital trocar de fornecedor, ela nem percebe. E, no treinamento, entregam um bisturi **de borracha**, e o gesto dela é o mesmo.

```animacao
instrumentadora-java
```

## Sem injeção

```java
class Pedidos {
    private final Avisos avisos = new AvisosPorEmail("smtp.cantina.com", 587);
}
```

A classe de pedidos agora sabe **de e-mail**: o servidor, a porta. Para testar uma soma, você mandaria e-mails de verdade. Para trocar por mensagem de texto, mexeria aqui.

## Com injeção

```java src/main/java/cantina/Avisos.java
package cantina;

public interface Avisos {
    void enviar(String para, String texto);
}
```

```java src/main/java/cantina/AvisosNoLog.java
package cantina;

import org.springframework.stereotype.Component;

@Component
class AvisosNoLog implements Avisos {
    @Override
    public void enviar(String para, String texto) {
        System.out.println("para " + para + ": " + texto);
    }
}
```

```java src/main/java/cantina/Pedidos.java
package cantina;

import org.springframework.stereotype.Service;

@Service
class Pedidos {

    private final Avisos avisos;

    Pedidos(Avisos avisos) {          // "preciso de alguém que avise"
        this.avisos = avisos;
    }

    void fechar(String cliente) {
        avisos.enviar(cliente, "seu pedido saiu");
    }
}
```

`Pedidos` pede um `Avisos`. **Não sabe qual.** O Spring olha as classes marcadas, acha uma que serve, cria e entrega.

Um pequeno código que roda assim que o programa abre:

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
class AoAbrir implements CommandLineRunner {
    private final Pedidos pedidos;

    AoAbrir(Pedidos pedidos) { this.pedidos = pedidos; }

    @Override
    public void run(String... args) { pedidos.fechar("Bia"); }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
para Bia: seu pedido saiu
```

Ninguém escreveu `new Pedidos(...)`. O Spring montou a corrente inteira:

**Quem o Spring criou primeiro**

```fluxo
AvisosNoLog -> Pedidos (recebeu Avisos) -> AoAbrir (recebeu Pedidos)
```

## Por que no construtor

Você vai ver muito código assim:

```java
@Autowired
private Avisos avisos;   // evite
```

| | Construtor | Campo com `@Autowired` |
| --- | --- | --- |
| O campo pode ser `final` | Sim | Não |
| Criar o objeto no teste | `new Pedidos(falso)` | Precisa do Spring |
| Mostra quando há dependências demais | Sim, o construtor fica enorme | Não, fica escondido |

Com **um** construtor, nem é preciso escrever `@Autowired`. E, se ele tem oito parâmetros, a classe está pedindo para ser dividida.

## No teste, sem Spring

```java
var enviados = new ArrayList<String>();
var pedidos = new Pedidos((para, texto) -> enviados.add(para));

pedidos.fechar("Bia");

assertThat(enviados).containsExactly("Bia");
```

O bisturi de borracha. Roda em milésimos, e é o maior ganho de todos.

## Quando falta ou sobra

Se **ninguém** cumpre a interface, o programa não abre, e o Spring explica:

```text saída
APPLICATION FAILED TO START

Description:

Parameter 0 of constructor in cantina.Pedidos required a bean of type 'cantina.Avisos' that could not be found.

Action:

Consider defining a bean of type 'cantina.Avisos' in your configuration.
```

Quase sempre, é a marca `@Component` que faltou, ou a classe está fora da pasta. Se houver **duas** que servem, ele também para e pergunta qual. O próximo artigo mostra como escolher.

- [ ] Dependências no construtor, com campos `final`
- [ ] Interface só onde pode haver troca
- [ ] O teste da regra não abre o Spring

> [!nao] Não é só para o Spring
>
> A ideia vale em qualquer linguagem, e até sem ferramenta nenhuma: receba pelo construtor e monte tudo no `main`. O Spring só poupa o trabalho de montar.

> [!atencao] Injetar tudo
>
> `Produto`, `Pedido` e `Item` são **dados**. Crie com `new`, à vontade. Injeção é para quem **faz** coisas: avisar, gravar, calcular com regras.
