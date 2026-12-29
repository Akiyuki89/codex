> [!definicao]
>
> Uma **lambda** é uma função **sem nome**, escrita no lugar onde vai ser usada. `p -> p.preco() > 5` lê-se: “dado um `p`, responda se o preço dele passa de 5”.

> [!analogia] O bilhete para a babá
>
> Você vai sair e deixa um bilhete: “**se** ela acordar, dê água”. Escrever o bilhete **não** dá água a ninguém. A babá o guarda e segue a instrução **quando** a hora chegar, talvez três vezes, talvez nenhuma. A lambda é o bilhete: uma instrução entregue a outra pessoa.

```animacao
bilhete-para-a-baba-java
```

## Entregar uma instrução

```java Bilhete.java
record Produto(String nome, int preco) { }

void main() {
    var cardapio = new ArrayList<>(List.of(
        new Produto("coxinha", 7), new Produto("suco", 5), new Produto("bolo", 6)));

    cardapio.removeIf(p -> p.preco() > 6);
    cardapio.forEach(p -> IO.println(p.nome()));
}
```

Rodando com `java Bilhete.java`:

```text saída
suco
bolo
```

`removeIf` sabe percorrer a lista e tirar itens. O que ele **não** sabe é a **sua** regra. Você a entrega no bilhete, e ele a aplica a cada produto.

## As formas de escrever

| Escrita | Quando |
| --- | --- |
| `p -> p.preco() > 6` | Um parâmetro, uma expressão |
| `(a, b) -> a + b` | Dois ou mais: parênteses |
| `() -> IO.println("oi")` | Nenhum: parênteses vazios |
| `p -> { ...; return x; }` | Várias linhas: chaves e `return` |

O Java descobre o tipo de `p` sozinho: em uma lista de produtos, só pode ser um produto.

## Ela não roda na hora

```java Depois.java
void main() {
    Runnable bilhete = () -> IO.println("dando água");
    IO.println("escrevi o bilhete");
    bilhete.run();
    bilhete.run();
}
```

Rodando com `java Depois.java`:

```text saída
escrevi o bilhete
dando água
dando água
```

A lambda foi guardada em uma variável, como qualquer valor. Só fez algo quando alguém chamou `run()`.

## O que ela enxerga

Pode usar variáveis de fora, desde que **não mudem**:

```java Muda.java
void main() {
    int total = 0;
    List.of(7, 5, 6).forEach(preco -> total += preco);
    IO.println(total);
}
```

Rodando com `java Muda.java`:

```text saída
Muda.java:3: error: local variables referenced from a lambda expression must be final or effectively final
    List.of(7, 5, 6).forEach(preco -> total += preco);
                                      ^
1 error
error: compilation failed
```

“Precisa ser final, ou agir como se fosse”. O motivo: o bilhete pode ser lido muito depois, por outra pessoa. Se a variável mudasse no meio, qual valor valeria? O Java leva uma **cópia** e exige que ela seja estável.

Para somar, use um `for` comum. Ou, melhor, um stream, que chega já já.

- [ ] Leio a seta como “dado isto, faça aquilo”
- [ ] Sei que escrever não é executar
- [ ] As minhas lambdas cabem em uma linha

> [!nao] Lambda de quinze linhas
>
> Sem nome, quem lê precisa decifrar tudo. Tire para um método, `ehCaro`, e passe só a referência a ele.

> [!atencao] Truque do array de um elemento
>
> `int[] total = {0};` dentro da lambda engana o compilador e funciona. Também esconde uma mudança onde ninguém espera, e quebra se rodar em paralelo.
