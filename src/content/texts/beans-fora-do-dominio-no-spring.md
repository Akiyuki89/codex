> [!definicao]
>
> Para o Spring entregar um caso de uso, ele precisa ser um **bean**. Em vez de anotar a classe com `@Service`, uma classe de **configuração**, fora das regras, diz como montá-la.

> [!analogia] A etiqueta no cabide
>
> No brechó da Ana, o preço não é colado **na roupa**: estragaria o tecido. Vai pendurado no **cabide**. A roupa continua sendo só roupa, e serve em qualquer loja, ou em nenhuma. Quando ela fecha o brechó, tira os cabides, e as peças estão perfeitas. Anotação de framework dentro das regras é etiqueta colada no pano.

```animacao
etiqueta-no-cabide-java
```

## O cabide

```java src/main/java/cantina/config/Montagem.java
package cantina.config;

import cantina.adaptador.memoria.PedidosEmMemoria;
import cantina.aplicacao.*;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.*;

@Configuration
class Montagem {
    @Bean Pedidos pedidos() { return new PedidosEmMemoria(); }
    @Bean Avisos avisos()   { return LoggerFactory.getLogger("cozinha")::info; }

    @Bean AbrirPedido abrirPedido(Pedidos pedidos)                  { return new AbrirPedido(pedidos); }
    @Bean FecharPedido fecharPedido(Pedidos pedidos, Avisos avisos) { return new FecharPedido(pedidos, avisos); }
}
```

É o único lugar do sistema que conhece **todas** as peças. Quer saber qual é o `Pedidos` de verdade? Está escrito aqui. Este lugar tem nome: *composition root*, a raiz da montagem.

Se alguém esquecer uma linha, o erro aparece ao **abrir** o programa, e não no meio do almoço:

```text saída
com todos: abriu
sem o Avisos:
required a bean of type 'cantina.aplicacao.Avisos' that could not be found
```

## Com cem casos de uso

Uma linha por caso cansa. Há duas saídas.

**Uma marca sua.** Uma anotação que mora na `aplicacao` e **não é** do Spring:

```java marca/src/main/java/cantina/aplicacao/CasoDeUso.java
package cantina.aplicacao;

import java.lang.annotation.*;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.TYPE)
public @interface CasoDeUso { }
```

E, do lado de fora, a configuração manda o Spring procurá-la:

```java marca/src/main/java/cantina/config/Montagem.java
package cantina.config;

import cantina.adaptador.memoria.PedidosEmMemoria;
import cantina.aplicacao.*;
import org.springframework.context.annotation.*;

@Configuration
@ComponentScan(basePackages = "cantina.aplicacao",
               includeFilters = @ComponentScan.Filter(CasoDeUso.class))
class Montagem {
    @Bean Pedidos pedidos() { return new PedidosEmMemoria(); }
    @Bean Avisos avisos()   { return texto -> { }; }
}
```

```text saída
achou abrirPedido
achou fecharPedido
```

As classes têm uma etiqueta, e ela é **nossa**. De brinde, `@CasoDeUso` ainda documenta.

**Aceitar o `@Service`.** É a segunda saída, e muita gente boa a escolhe.

## Vale a pena evitar @Service?

| Argumento | Peso |
| --- | --- |
| “Posso trocar o Spring” | Pequeno: quase ninguém troca |
| “O teste não precisa do Spring” | Nenhum: com `@Service`, `new` também funciona |
| “O módulo não tem o Spring no caminho” | **Grande**: aí, nenhum outro pedaço dele entra |
| “É mais simples” | Grande, a favor do `@Service` |

A anotação sozinha não estraga nada. O risco é o que vem **atrás** dela: depois de um `import` do Spring, o segundo parece normal. Escolha, escreva, e deixe um teste vigiando.

- [ ] Existe um lugar que mostra a montagem inteira
- [ ] As regras não sabem que existe um contêiner
- [ ] A equipe decidiu sobre `@Service` e escreveu
- [ ] Os testes criam os casos com `new`

> [!nao] Adaptadores podem anotar
>
> `@RestController`, `@Repository` e `@Component` nos adaptadores estão certos. Eles **são** o lado do Spring.

> [!atencao] Pedir ao contexto
>
> `contexto.getBean(FecharPedido.class)` no meio do código é a [gaveta global](/conceitos/singleton-em-java) de novo. Receba pelo construtor.
