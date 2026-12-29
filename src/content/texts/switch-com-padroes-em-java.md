> [!definicao]
>
> O **switch com padrões** decide pelo **tipo** do objeto, e não só pelo valor. Cada `case` entrega o objeto com o tipo certo, e `when` acrescenta uma condição.

> [!analogia] A esteira do aeroporto
>
> As malas passam na esteira. Quem trabalha ali olha cada uma: **prancha** vai para o carrinho comprido, **gaiola** vai para a sala com ar, **mala** vai para o caminhão. E tem um detalhe: “mala, **quando** passa de 23 quilos, etiqueta de pesada”. Cada tipo tem o seu destino, e nenhuma fica rodando esquecida.

```animacao
esteira-do-aeroporto-java
```

## Um caso por tipo

```java Esteira.java
sealed interface Bagagem { }
record Mala(int quilos) implements Bagagem { }
record Prancha(int centimetros) implements Bagagem { }
record Gaiola(String animal) implements Bagagem { }

String destino(Bagagem bagagem) {
    return switch (bagagem) {
        case Mala m when m.quilos() > 23 -> "caminhão, etiqueta de pesada";
        case Mala m -> "caminhão";
        case Prancha p -> "carrinho de " + p.centimetros() + " cm";
        case Gaiola g -> "sala com ar, cuidado com o " + g.animal();
    };
}

void main() {
    IO.println(destino(new Mala(15)));
    IO.println(destino(new Mala(30)));
    IO.println(destino(new Prancha(190)));
    IO.println(destino(new Gaiola("papagaio")));
}
```

Rodando com `java Esteira.java`:

```text saída
caminhão
caminhão, etiqueta de pesada
carrinho de 190 cm
sala com ar, cuidado com o papagaio
```

`case Mala m when m.quilos() > 23` lê-se: “se for uma mala, chame de `m`, **quando** ela passar de 23”.

## A ordem é conferida

E se a mala comum viesse antes da pesada?

```java Ordem.java
record Mala(int quilos) { }

String destino(Object coisa) {
    return switch (coisa) {
        case Mala m -> "caminhão";
        case Mala m when m.quilos() > 23 -> "pesada";
        default -> "balcão";
    };
}

void main() { }
```

Rodando com `java Ordem.java`:

```text saída
Ordem.java:6: error: this case label is dominated by a preceding case label
        case Mala m when m.quilos() > 23 -> "pesada";
             ^
1 error
error: compilation failed
```

“Este caso é **dominado** pelo de cima”: nunca seria alcançado. Com uma fila de `if`, isso passaria calado.

## default, ou não

| O que entra no switch | `default` |
| --- | --- |
| Enum | Não ponha |
| Tipo selado | Não ponha |
| `Object`, `String`, `int` | Obrigatório |

Por que evitar quando dá? Porque o `default` **engole** o caso novo. Sem ele, o Java mostra cada lugar onde falta decidir.

## E o null?

Sem tratar, um `switch` com null cai, com `NullPointerException`. Se ele é possível, diga:

```java Nulo.java
String saudar(String nome) {
    return switch (nome) {
        case null -> "Oi, visitante";
        case "Lia" -> "Oi, chefe";
        default -> "Oi, " + nome;
    };
}

void main() {
    IO.println(saudar(null));
    IO.println(saudar("Lia"));
    IO.println(saudar("Bia"));
}
```

Rodando com `java Nulo.java`:

```text saída
Oi, visitante
Oi, chefe
Oi, Bia
```

## Switch ou polimorfismo?

Os dois resolvem “cada tipo de um jeito”. A pergunta é: o que vai **crescer**?

**Qual cresce mais?**

```fluxo
Tipos novos sempre? Método em cada classe
Operações novas sobre os mesmos tipos? Switch
Os tipos são só dados? Switch
```

- [ ] Do mais específico ao mais geral
- [ ] Sem `default` em enum e selado
- [ ] Decidi o que fazer com `null`

> [!nao] Conta comprida dentro do case
>
> Três linhas já escondem o desenho. Chame um método: `case Mala m -> despachar(m);`.

> [!atencao] Dois when que se sobrepõem
>
> `when quilos > 20` antes de `when quilos > 30`: o segundo nunca roda, e **disso** o Java não avisa. A condição é por sua conta.
