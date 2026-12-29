> [!definicao]
>
> Um **limite** restringe quais tipos podem ocupar a letra. `<T extends Preco>` aceita só quem **é um** `Preco`. Em troca, o código pode chamar os métodos de `Preco`.

> [!analogia] A vaga de emprego
>
> “Contrata-se **qualquer pessoa**.” Ótimo, mas então você não pode pedir que ela dirija: talvez não saiba. “Contrata-se quem tenha **carteira de motorista**.” Agora vêm menos candidatos, e você **pode entregar a chave** a qualquer um que apareça.

```animacao
vaga-de-motorista-java
```

## Sem limite, sem chave

```java Sem.java
<T> T maior(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}

void main() { }
```

Rodando com `java Sem.java`:

```text saída
Sem.java:2: error: cannot find symbol
    return a.compareTo(b) >= 0 ? a : b;
            ^
  symbol:   method compareTo(T)
  location: variable a of type T
  where T is a type-variable:
    T extends Object declared in method <T>maior(T,T)
1 error
error: compilation failed
```

`T` pode ser qualquer coisa, e qualquer coisa não sabe se comparar.

## Com limite

`Comparable` é a interface de quem sabe dizer se vem antes ou depois:

```java Com.java
<T extends Comparable<T>> T maior(T a, T b) {
    return a.compareTo(b) >= 0 ? a : b;
}

void main() {
    IO.println(maior(7, 5));
    IO.println(maior("Bia", "Rui"));
}
```

Rodando com `java Com.java`:

```text saída
7
Rui
```

Leia `<T extends Comparable<T>>` como: “um T que saiba se comparar **com outro T**”. Um número sabe, um texto sabe. Seu `Pedido`, só se você ensinar.

Repare: `Comparable` é uma **interface**, e mesmo assim se escreve `extends`. Aqui a palavra vale para os dois casos.

## Com classes suas

```java Loja.java
interface ComPreco { int preco(); }
record Salgado(String nome, int preco) implements ComPreco { }
record Bebida(String nome, int preco, int ml) implements ComPreco { }

<T extends ComPreco> T maisBarato(List<T> opcoes) {
    T melhor = opcoes.get(0);
    for (T opcao : opcoes) {
        if (opcao.preco() < melhor.preco()) melhor = opcao;
    }
    return melhor;
}

void main() {
    Bebida b = maisBarato(List.of(new Bebida("Suco", 5, 300), new Bebida("Água", 3, 500)));
    IO.println(b.nome() + ", " + b.ml() + " ml");
}
```

Rodando com `java Loja.java`:

```text saída
Água, 500 ml
```

Por que não receber só `List<ComPreco>` e pronto? Porque aí voltaria um `ComPreco`, que não tem `ml()`. Com a letra, entra bebida e **sai bebida**.

| Escrito | Aceita |
| --- | --- |
| `<T>` | Qualquer objeto |
| `<T extends ComPreco>` | Quem é um `ComPreco` |
| `<T extends ComPreco & Comparable<T>>` | Quem é **as duas** coisas |

## E o super?

Em uma letra, não existe `<T super ...>`. A palavra `super` só aparece no **ponto de interrogação**, `? super T`, que é o próximo artigo.

- [ ] Sei dizer qual habilidade o limite me deu
- [ ] O limite é o menor que resolve
- [ ] Voltou o tipo exato, e não um mais geral

> [!nao] Limite que ninguém usa
>
> `<T extends Produto>` em um método que não chama nada de Produto só afasta quem poderia usar.

> [!atencao] Letra onde bastava o tipo
>
> Se `T` aparece **uma vez** só, na entrada, você não precisa dela: receba o tipo ou use `?`.
