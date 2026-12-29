> [!definicao]
>
> Um **monólito modular** é um sistema publicado como **um só** programa, mas dividido por dentro em módulos com fronteiras respeitadas. O **Spring Modulith** é a biblioteca que confere essas fronteiras.

> [!analogia] O prédio de apartamentos
>
> Um terreno, um telhado, uma conta de água, um porteiro. E, dentro, **apartamentos**: cada um com a sua porta, a sua chave e a sua bagunça. O vizinho toca a campainha, e não atravessa a parede. Três casas em três bairros dariam mais liberdade, e também três telhados, três obras e um ônibus para pedir açúcar. O prédio sem paredes, por outro lado, é um galpão.

```animacao
predio-de-apartamentos-java
```

## As paredes

Cada pacote logo abaixo do principal é um módulo. O que está direto nele é **público** para os vizinhos. O que está em subpacotes é **interno**:

```arvore
cantina/
  CantinaApplication.java
  pedidos/
    Pedidos.java
    PedidoFechado.java
  estoque/
    Estoque.java
    interno/
      Prateleira.java
```

```java src/main/java/cantina/pedidos/PedidoFechado.java
package cantina.pedidos;

public record PedidoFechado(int numero, String item) { }
```

```java src/main/java/cantina/pedidos/Pedidos.java
package cantina.pedidos;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class Pedidos {
    private final ApplicationEventPublisher eventos;
    Pedidos(ApplicationEventPublisher eventos) { this.eventos = eventos; }

    @Transactional
    public void fechar(int numero, String item) { eventos.publishEvent(new PedidoFechado(numero, item)); }
}
```

```java src/main/java/cantina/estoque/interno/Prateleira.java
package cantina.estoque.interno;

import org.springframework.stereotype.Component;

@Component
public class Prateleira {
    public void tirar(String item) {
        if (item.equals("bolo")) throw new IllegalStateException("acabou o bolo");
        System.out.println("> estoque: saiu 1 " + item);
    }
}
```

```java src/main/java/cantina/estoque/Estoque.java
package cantina.estoque;

import cantina.estoque.interno.Prateleira;
import cantina.pedidos.PedidoFechado;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Service;

@Service
public class Estoque {
    private final Prateleira prateleira;
    Estoque(Prateleira prateleira) { this.prateleira = prateleira; }

    @ApplicationModuleListener
    void aoFechar(PedidoFechado fato) { prateleira.tirar(fato.item()); }
}
```

`estoque` conhece `pedidos`, e `pedidos` nem sabe que `estoque` existe.

## A conferência

```java src/main/java/cantina/Conferir.java
package cantina;

import org.springframework.modulith.core.ApplicationModules;

class Conferir {                              // no seu projeto, isto é um teste
    public static void main(String[] args) {
        var modulos = ApplicationModules.of(CantinaApplication.class);
        modulos.forEach(m -> System.out.println("módulo: " + m.getDisplayName()));
        try { modulos.verify(); System.out.println("paredes no lugar"); }
        catch (Exception e) { System.out.println(e.getMessage()); }
    }
}
```

```text saída
módulo: Pedidos
módulo: Estoque
paredes no lugar

alguém atravessa a parede:
Cycle detected: Slice estoque -> Slice pedidos -> Slice estoque
Module 'pedidos' depends on non-exposed type estoque.interno.Prateleira within module 'estoque'
```

Uma linha errada deu **dois** avisos: o `pedidos` entrou no assunto interno do vizinho, e os dois passaram a depender um do outro, em círculo.

## O evento que não se perde

`@ApplicationModuleListener` faz três coisas: espera o `commit`, roda em outra thread e em outra transação. E, com o registro de eventos ligado, a biblioteca **grava** cada um em uma tabela até ele ser atendido:

```text saída
estoque: saiu 1 suco
eventos ainda por atender:
{"numero":42,"item":"bolo"}
```

O bolo falhou, e o fato continua lá, à espera de nova tentativa. É o [outbox](/conceitos/outbox-no-spring), pronto.

## Mais dois presentes

- **Teste por módulo:** `@ApplicationModuleTest` sobe só o módulo do teste, e não o sistema todo
- **Desenho:** `new Documenter(modulos).writeDocumentation()` gera diagramas a partir do código. Eles não envelhecem

## Por que começar por aqui

| | Galpão | Prédio | Casas separadas |
| --- | --- | --- | --- |
| Publicar | Uma vez | Uma vez | Cada uma |
| Uma transação | Sim | Sim, dentro do módulo | Não |
| Mudar a fronteira | Nem existe | Uma tarde | **Meses** |
| Falha de rede entre partes | Não | Não | Sempre possível |

As fronteiras do primeiro dia quase sempre estão erradas. No prédio, derrubar uma parede custa pouco.

- [ ] Cada módulo é um assunto da cantina
- [ ] A conferência roda em todo build
- [ ] Os módulos se avisam por eventos ou por uma classe pública
- [ ] Nenhum lê as tabelas do outro

> [!nao] Tabelas com dono
>
> Dê a cada módulo as suas, com um *schema* ou um prefixo no nome. Se um dia ele sair do prédio, já leva a mobília.

> [!atencao] Tudo público por preguiça
>
> O Modulith só protege o que está em subpacotes ou sem `public`. Se cada módulo tem trinta classes no pacote principal, a parede é de papel.
