> [!definicao]
>
> Uma **anotação** é uma etiqueta presa ao código, começando com `@`. Ela dá uma **informação** sobre a classe, o método ou o atributo. Quem age é quem a **lê**: o compilador, uma ferramenta ou outro programa.

> [!analogia] O adesivo na caixa de mudança
>
> Você cola na caixa: “**FRÁGIL**”. O adesivo não protege nada: a caixa continua caindo igual. Mas o carregador **lê** e a carrega com cuidado. “COZINHA”? Ele deixa no cômodo certo. Se ninguém da mudança souber ler, os adesivos são só enfeite.

```animacao
adesivo-na-caixa-java
```

## As que o compilador lê

| Etiqueta | Diz |
| --- | --- |
| `@Override` | “Estou trocando um método da mãe. Confira” |
| `@Deprecated` | “Isto é antigo. Evite” |
| `@SuppressWarnings("...")` | “Sei desse aviso. Não mostre” |
| `@FunctionalInterface` | “Esta interface só pode ter um método” |

Veja a de “evite” agindo:

```java Antigo.java
public class Antigo {
    /** @deprecated use {@link #total(int, int)} */
    @Deprecated(since = "2.0", forRemoval = true)
    static int soma(int a, int b) { return a + b; }

    static int total(int a, int b) { return a + b; }
}
```

```java Usa.java
public class Usa {
    public static void main(String[] args) {
        System.out.println(Antigo.soma(7, 5));
    }
}
```

```bash
javac Usa.java
```

```text saída
Usa.java:3: warning: [removal] soma(int,int) in Antigo has been deprecated and marked for removal
        System.out.println(Antigo.soma(7, 5));
                                 ^
1 warning
```

Compilou, e avisou: “marcado **para remoção**”. O método antigo continua funcionando enquanto todos trocam pelo novo. É assim que uma biblioteca muda sem quebrar ninguém de surpresa.

`since` e `forRemoval` são **valores** da etiqueta, como escrever o cômodo no adesivo.

## As que outras ferramentas leem

Daqui a alguns módulos, você verá código assim:

```java
@RestController
class CardapioController {

    @GetMapping("/produtos")
    List<Produto> listar() { ... }
}
```

Nenhuma linha “liga” o endereço `/produtos` ao método. É o **Spring** que, ao iniciar, procura as etiquetas e faz a ligação. O **JUnit** faz o mesmo com `@Test`: acha os métodos marcados e os executa.

É por isso que esses programas parecem mágica no começo. Não é: é alguém lendo adesivos.

**Quem lê a etiqueta?**

```fluxo
O compilador, na hora de compilar
Um processador, que gera código ao compilar
Um programa, já rodando, por reflexão
```

## Quando uma etiqueta “não funciona”

A pergunta certa é **quem deveria ler, e se está lendo**. `@Test` em um projeto sem JUnit é só um adesivo. `@GetMapping` em uma classe que o Spring não encontrou, também. Nenhum dos dois dá erro.

- [ ] Sei quem lê cada etiqueta que uso
- [ ] Meus métodos trocados têm `@Override`
- [ ] Ao marcar algo como antigo, digo o que usar no lugar

> [!nao] Calar avisos sem ler
>
> `@SuppressWarnings("all")` no topo da classe desliga o alarme da casa inteira. Se precisar, no menor lugar possível e com o motivo ao lado.

> [!atencao] Etiqueta demais
>
> Um método com nove anotações tem o comportamento escondido em nove lugares. Quem lê precisa saber o que cada uma faz antes de entender uma linha.
