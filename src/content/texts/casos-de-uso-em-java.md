> [!definicao]
>
> Um **caso de uso** é uma ação completa que alguém quer realizar: *fechar um pedido*. No código, é uma classe que **coordena** os passos: busca o que precisa, chama as regras, guarda e avisa.

> [!analogia] O guia da excursão
>
> O guia diz: “primeiro o museu, depois o almoço, às três o ônibus”. Ele não pintou os quadros, não cozinha e não dirige. Sabe a **ordem** e com quem falar em cada parada. Se o museu está fechado, avisa o grupo. Um guia que resolve cozinhar o almoço atrasa o passeio e ainda queima o arroz. O caso de uso é o guia: a regra é do pedido, e a entrega é do correio.

```animacao
guia-da-excursao-java
```

## Fechar um pedido

```java src/main/java/cantina/aplicacao/FecharPedido.java
package cantina.aplicacao;

import cantina.dominio.Dinheiro;

public class FecharPedido {
    public record Recibo(int numero, Dinheiro total) { }

    private final Pedidos pedidos;
    private final Avisos avisos;

    public FecharPedido(Pedidos pedidos, Avisos avisos) {
        this.pedidos = pedidos;
        this.avisos = avisos;
    }

    public Recibo executar(int numero) {
        var pedido = pedidos.comNumero(numero).orElseThrow(() -> new PedidoNaoEncontrado(numero));
        pedido.fechar();
        pedidos.guardar(pedido);
        avisos.cozinha("preparar o pedido " + numero + ", de " + pedido.cliente());
        return new Recibo(numero, pedido.total());
    }
}
```

O `executar` cabe em cinco linhas, e quase todo caso de uso tem esta forma:

1. **Busca** o que precisa
2. **Manda fazer**, chamando a entidade
3. **Guarda** o resultado
4. **Avisa** quem interessa
5. **Devolve** o mínimo

Procure um `if` com regra da cantina. Não há. “Sem itens não fecha” está em `pedido.fechar()`. Se aparecer um aqui, desconfie: talvez ele seja da entidade.

## Usar

```java src/main/java/cantina/Provar.java
package cantina;

import cantina.adaptador.memoria.PedidosEmMemoria;
import cantina.aplicacao.*;
import cantina.dominio.*;
import java.util.List;

class Provar {
    public static void main(String[] args) {
        var pedidos = new PedidosEmMemoria();
        var abrir = new AbrirPedido(pedidos);
        var fechar = new FecharPedido(pedidos, texto -> System.out.println("[cozinha] " + texto));

        int numero = abrir.executar("Bia", List.of(new Item("suco", 2, new Dinheiro(800))));
        System.out.println(fechar.executar(numero));

        for (int n : new int[] {numero, 99}) {
            try { fechar.executar(n); }
            catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName() + ": " + e.getMessage()); }
        }
    }
}
```

Rodando com `java src/main/java/cantina/Provar.java`:

```text saída
[cozinha] preparar o pedido 1, de Bia
Recibo[numero=1, total=R$ 16,00]
RegraQuebrada: o pedido 1 já foi fechado
PedidoNaoEncontrado: não existe o pedido 99
```

Sem Spring, sem banco e sem web, a cantina **funciona**. O resto é jeito de chegar até ela.

## Os nomes contam o sistema

Abra o pacote e leia:

```arvore
aplicacao/
  AbrirPedido.java
  AdicionarItem.java
  CancelarPedido.java
  FecharPedido.java
  PedirReembolso.java
```

Quem chegou hoje já sabe o que a cantina faz. Um `PedidoService` com trinta métodos não conta nada até ser aberto. E, quando duas pessoas mexem em casos diferentes, não brigam pelo mesmo arquivo.

## O que entra, o que sai

- **Entra** o necessário: um número, ou um `record` se forem vários valores. Nunca um `HttpServletRequest`
- **Sai** um `record` pequeno, como o `Recibo`. Evite devolver a entidade: a tela passaria a depender dela, e poderia chamar `fechar()` por conta própria

## E só para ler?

Uma tela de lista não decide nada. Não precisa de entidade nem de caso de uso cheio de passos: uma consulta que devolve um `record` pronto para a tela basta. Separar quem **muda** de quem **lê** é uma ideia que volta no próximo módulo, com o nome de CQRS.

- [ ] O nome é uma ação que a Lia reconhece
- [ ] Não há regra da cantina aqui
- [ ] Não há nada de HTTP nem de SQL
- [ ] Cabe na tela sem rolar

> [!nao] Um caso chama outro?
>
> Evite. Se `FecharPedido` chama `EmitirNota`, que chama outro, ninguém mais sabe onde começa a transação. Extraia o que é comum para o domínio, ou avise com um evento.

> [!atencao] Caso de uso que só repassa
>
> `BuscarProduto` com uma linha, `return produtos.comId(id)`, não coordena nada. Em uma parte simples do sistema, deixe o controlador falar direto com a porta.
