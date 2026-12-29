> [!definicao]
>
> **Herança** é criar uma classe a partir de outra, com `extends`. A nova, chamada **filha** ou *subclasse*, recebe o que a **mãe**, ou *superclasse*, já tem. Depois acrescenta ou troca o que for diferente.

> [!analogia] A receita da avó
>
> A avó tem a receita do **bolo simples**. Sua tia não escreve outra do zero. Anota: “**igual ao da avó**, mais cenoura e cobertura”. Se a avó descobre que o forno deve ser mais baixo e corrige a receita, o bolo da tia **melhora junto**. E, se a avó trocar a farinha por outra, o da tia também muda, **querendo ou não**.

```animacao
receita-da-avo-java
```

## Igual, mais a diferença

```java Bolos.java
class Produto {
    String nome;
    int preco;

    Produto(String nome, int preco) {
        this.nome = nome;
        this.preco = preco;
    }

    String etiqueta() {
        return nome + " R$ " + preco;
    }
}

class Bebida extends Produto {
    int mililitros;

    Bebida(String nome, int preco, int mililitros) {
        super(nome, preco);
        this.mililitros = mililitros;
    }

    @Override
    String etiqueta() {
        return super.etiqueta() + " (" + mililitros + " ml)";
    }
}

void main() {
    IO.println(new Produto("Coxinha", 7).etiqueta());
    IO.println(new Bebida("Suco", 5, 300).etiqueta());
}
```

Rodando com `java Bolos.java`:

```text saída
Coxinha R$ 7
Suco R$ 5 (300 ml)
```

| Trecho | Lê-se |
| --- | --- |
| `extends Produto` | “Bebida **é um** Produto” |
| `super(nome, preco)` | “Mãe, cuide da sua parte” |
| `@Override` | “Estou **trocando** um método da mãe” |
| `super.etiqueta()` | “Faça do seu jeito, que eu completo” |

A `Bebida` não declarou `nome` nem `preco`, e tem os dois.

## Para que serve o @Override

Ele não muda o que o programa faz. Ele pede ao Java que **confira**. Veja um erro de digitação:

```java Digitou.java
class Produto {
    String etiqueta() { return "produto"; }
}

class Bebida extends Produto {
    @Override
    String etiketa() { return "bebida"; }
}

void main() { }
```

Rodando com `java Digitou.java`:

```text saída
Digitou.java:6: error: method does not override or implement a method from a supertype
    @Override
    ^
1 error
error: compilation failed
```

Sem a marca, isso compilaria, e você teria **dois** métodos. O da mãe continuaria sendo usado, em silêncio.

## O teste do “é um”

Antes de escrever `extends`, diga a frase em voz alta:

- Bebida **é um** produto? Sim
- Cliente **é um** pedido? Não. Cliente **tem** pedidos

Se a frase soa estranha, não é herança. E há uma segunda pergunta: “**em todo lugar** onde se usa a mãe, a filha serve?”. Pinguim é uma ave, mas, se `Ave` tem `voar()`, dá problema.

## Todas têm uma mãe

Quem não escreve `extends` herda de **`Object`**, a avó de todas. É dela que vêm `toString`, `equals` e `hashCode`, que você verá adiante.

E só há **uma** mãe por classe. Quando algo precisa ser duas coisas, entram as **interfaces**.

- [ ] A frase “é um” faz sentido
- [ ] A filha serve em qualquer lugar da mãe
- [ ] Escrevo `@Override` sempre

> [!nao] Herdar só para aproveitar código
>
> `Relatorio extends Impressora` para usar um método dela cria um parentesco falso. Para aproveitar, **tenha** uma impressora como atributo.

> [!atencao] Família grande demais
>
> Cinco níveis de herança, e ninguém sabe de onde vem um método. Dois níveis já bastam quase sempre. Mudar a avó mexe com todos os netos.
