> [!definicao]
>
> Uma classe pode ser escrita **dentro** de outra. Com `static`, ela só mora ali. Sem `static`, cada objeto dela fica **ligado** a um objeto da classe de fora. E a **anônima** é criada na hora do uso, sem nome.

> [!analogia] O bolso do casaco
>
> O bolso é **costurado**: sem casaco, não há bolso, e quem carrega o bolso carrega o casaco inteiro. Já o **cachecol** que veio na mesma sacola é do conjunto, mas anda sozinho. E tem o **guardanapo** que você dobra em barquinho para entreter a criança: usou uma vez, nem ganhou nome.

```animacao
bolso-do-casaco-java
```

## O cachecol: aninhada com static

```java Pedido.java
class Pedido {
    static class Item {
        final String nome;
        final int preco;

        Item(String nome, int preco) {
            this.nome = nome;
            this.preco = preco;
        }
    }

    private final List<Item> itens = new ArrayList<>();

    void adicionar(String nome, int preco) {
        itens.add(new Item(nome, preco));
    }

    int total() {
        int soma = 0;
        for (Item item : itens) soma += item.preco;
        return soma;
    }
}

void main() {
    Pedido p = new Pedido();
    p.adicionar("Coxinha", 7);
    p.adicionar("Suco", 5);
    IO.println(p.total());
}
```

Rodando com `java Pedido.java`:

```text saída
12
```

`Item` só existe por causa do pedido, então mora com ele. De fora, chama-se `Pedido.Item`. **Este é o jeito padrão.**

## O bolso: interna, sem static

```java Interna.java
class Turma {
    String nome = "5º B";

    class Aluno {
        String ficha() { return "aluno da turma " + nome; }
    }
}

void main() {
    Turma turma = new Turma();
    Turma.Aluno aluno = turma.new Aluno();
    IO.println(aluno.ficha());
}
```

Rodando com `java Interna.java`:

```text saída
aluno da turma 5º B
```

O aluno leu `nome`, que é **da turma**. Ele carrega, escondido, um fio até ela. Por isso a criação é esquisita, `turma.new Aluno()`.

O preço do fio: enquanto alguém guardar o aluno, a turma inteira fica na memória. Só use quando precisar mesmo dele.

## O guardanapo: anônima

```java Anonima.java
interface Saudacao {
    String dizer(String nome);
}

void main() {
    Saudacao formal = new Saudacao() {
        @Override
        public String dizer(String nome) {
            return "Prezada " + nome;
        }
    };
    Saudacao informal = nome -> "E aí, " + nome;

    IO.println(formal.dizer("Lia"));
    IO.println(informal.dizer("Lia"));
}
```

Rodando com `java Anonima.java`:

```text saída
Prezada Lia
E aí, Lia
```

A primeira diz: “faça um objeto que cumpre `Saudacao`, **assim**”. A segunda faz o mesmo em meia linha. É uma **lambda**, que serve quando a interface tem um método só. Você verá anônimas em código antigo; hoje, escreva lambdas.

| Tipo | Quando |
| --- | --- |
| `static class` dentro de outra | Peça que só serve àquela classe |
| `class` dentro de outra | Precisa dos dados do objeto de fora |
| Anônima | Interface com **mais de um** método, uso único |
| Lambda | Interface com um método só |

- [ ] Minha classe de dentro é `static`, salvo motivo
- [ ] Classe usada em muitos lugares ganhou arquivo próprio
- [ ] Prefiro lambda à anônima

> [!nao] Esconder uma classe grande
>
> Trezentas linhas dentro de outra classe não ficam organizadas: ficam difíceis de achar. Dê um arquivo a ela.

> [!atencao] Nos exemplos curtos deste curso
>
> Num arquivo com `void main()` solto, as classes que você escreve já moram dentro de uma classe que o Java cria. É por isso que aparece `Serie$Pedido` no `toString`.
