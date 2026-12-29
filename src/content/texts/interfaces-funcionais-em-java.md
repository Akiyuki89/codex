> [!definicao]
>
> Uma **interface funcional** tem **um único método** sem corpo. Por isso uma lambda serve no lugar de um objeto dela: só há uma lacuna, e a lambda a preenche.

> [!analogia] O formulário com um campo só
>
> Se o formulário tem **um** campo, você escreve “42” e entrega: ninguém pergunta onde vai. Se tivesse dois, “42” seria a idade ou o número da casa? A lambda é uma resposta solta, sem rótulo. Só funciona porque há **um lugar só** onde ela pode caber.

```animacao
formulario-de-um-campo-java
```

## Do comprido ao curto

As três formas criam a mesma coisa:

```java Formas.java
interface Desconto {
    int sobre(int valor);
}

class DezPorCento implements Desconto {
    public int sobre(int valor) { return valor / 10; }
}

void mostrar(Desconto d) {
    IO.println("Desconto em 50: " + d.sobre(50));
}

void main() {
    mostrar(new DezPorCento());

    mostrar(new Desconto() {
        public int sobre(int valor) { return valor / 5; }
    });

    mostrar(valor -> 3);
}
```

Rodando com `java Formas.java`:

```text saída
Desconto em 50: 5
Desconto em 50: 10
Desconto em 50: 3
```

Na última, `mostrar` espera um `Desconto`. A interface tem **um** método, que recebe um `int` e devolve um `int`. Então o Java encaixa: `valor -> 3` **é** o `sobre`.

Lembra da prática do caixa, com `SemDesconto` e `DescontoProfessor`? Cada uma dessas classes caberia em meia linha.

## Conferir com a etiqueta

```java Dois.java
@FunctionalInterface
interface Desconto {
    int sobre(int valor);
    String nome();
}

void main() { }
```

Rodando com `java Dois.java`:

```text saída
Dois.java:1: error: Unexpected @FunctionalInterface annotation
@FunctionalInterface
^
  Desconto is not a functional interface
    multiple non-overriding abstract methods found in interface Desconto
1 error
error: compilation failed
```

`@FunctionalInterface` é um pedido: “**não deixe** ninguém pôr um segundo método aqui”. Sem ela, o erro surgiria longe, em cada lambda que parasse de compilar. Métodos `default` e `static` não contam: eles já têm corpo.

## A lambda não tem tipo próprio

```java
var d = valor -> 3;   // não compila: 3 o quê? desconto? imposto?
```

Sozinha, ela não diz nada. É o lugar onde é entregue que lhe dá um tipo. A mesma lambda pode ser um `Desconto` aqui e um `Imposto` ali.

## Criar a minha ou usar uma pronta?

| Situação | Escolha |
| --- | --- |
| É uma ideia do **seu** negócio: `Desconto`, `Frete` | Crie, com nome |
| É genérica: “recebe um, devolve outro” | Uma do Java |

As do Java, como `Function` e `Predicate`, são o próximo assunto. E um bônus: interfaces antigas, como `Comparator` e `Runnable`, têm um método só. Por isso já aceitam lambdas, mesmo tendo nascido muito antes delas.

- [ ] A minha interface tem um método sem corpo
- [ ] Pus `@FunctionalInterface`
- [ ] O nome diz algo do negócio

> [!nao] Lambda onde há estado
>
> Um desconto que precisa contar quantas vezes foi usado tem **memória**. Isso pede uma classe.

> [!atencao] Erro comum de leitura
>
> “incompatible types: incompatible parameter types in lambda expression” quer dizer que a quantidade de parâmetros não bate com a do método da interface. Abra a interface e conte.
