> [!definicao]
>
> Uma classe ou método **genérico** é escrito com uma **letra** no lugar do tipo, como `T`. Quem usa troca a letra por um tipo de verdade: `Caixa<String>`, `Caixa<Pedido>`.

> [!analogia] A receita de geleia
>
> “Lave **a fruta**, pique **a fruta**, cozinhe **a fruta** com açúcar.” A receita não diz qual. Hoje é morango, amanhã é uva. Você não precisa de um caderno com vinte receitas iguais, trocando uma palavra. Só não vale mudar **no meio**: começou com morango, o pote sai de morango.

```animacao
receita-de-geleia-java
```

## O problema

A cantina quer guardar “um valor e a hora em que foi anotado”. Serve para preço, para nome, para pedido. Três classes iguais? Uma só:

```java Anotado.java
record Anotado<T>(T valor, String hora) { }

void main() {
    Anotado<Integer> preco = new Anotado<>(7, "10h15");
    Anotado<String> nome = new Anotado<>("Bia", "10h20");

    int dobro = preco.valor() * 2;
    String grito = nome.valor().toUpperCase();

    IO.println(dobro + " " + grito);
}
```

Rodando com `java Anotado.java`:

```text saída
14 BIA
```

- `Anotado<T>`: “há um tipo, que chamarei de **T**”
- Em `Anotado<Integer>`, todo T vira Integer. Por isso `preco.valor()` já dá para multiplicar
- Em `Anotado<String>`, o mesmo código devolve texto

## Letras de costume

| Letra | Quer dizer |
| --- | --- |
| `T` | *Type*: um tipo qualquer |
| `E` | *Element*: o que há dentro de uma coleção |
| `K`, `V` | *Key* e *Value*: chave e valor |
| `R` | *Result*: o que volta |

São só nomes. Uma letra maiúscula ajuda a ver que não é uma classe de verdade.

## Um método genérico

A letra é declarada **antes do retorno**:

```java Metodo.java
<T> T primeiro(List<T> lista, T seVazia) {
    return lista.isEmpty() ? seVazia : lista.get(0);
}

void main() {
    String nome = primeiro(List.of("Bia", "Rui"), "ninguém");
    int numero = primeiro(new ArrayList<Integer>(), 0);
    IO.println(nome + " " + numero);
}
```

Rodando com `java Metodo.java`:

```text saída
Bia 0
```

O primeiro `<T>` **apresenta** a letra; o resto a usa. E veja que, na chamada, ninguém escreveu o tipo: o Java olhou a lista e entendeu.

## Duas letras

```java Par.java
record Par<A, B>(A primeiro, B segundo) {
    Par<B, A> trocar() { return new Par<>(segundo, primeiro); }
}

void main() {
    var p = new Par<>("mesa", 4);
    IO.println(p + " -> " + p.trocar());
}
```

Rodando com `java Par.java`:

```text saída
Par[primeiro=mesa, segundo=4] -> Par[primeiro=4, segundo=mesa]
```

`trocar` devolve um `Par<Integer, String>`. O Java acompanha a troca, e errar a ordem não compilaria.

## Quando criar

**Antes de pôr uma letra**

```fluxo
Há dois ou mais usos hoje? Genérico
Só um? Escreva o tipo de verdade
O código precisa saber algo do tipo? Falta um limite
```

- [ ] Existe mais de um tipo usando
- [ ] A letra aparece na entrada **e** na saída
- [ ] Não converto nada à mão lá dentro

> [!nao] Trocar Object por T e converter
>
> `T criar() { return (T) coisa; }` finge ser seguro. O aviso do compilador é verdadeiro: a queda vai acontecer na casa de quem chamou.

> [!atencao] static não enxerga a letra da classe
>
> A letra é escolhida por **objeto**, e static não tem objeto. Um método static declara a sua própria: `static <T> Caixa<T> de(T valor)`.
