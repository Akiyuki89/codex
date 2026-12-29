> [!definicao]
>
> Um **Repository** (repositório) guarda e devolve objetos do negócio como se fosse uma **coleção**, sem mostrar o banco. Uma **Unit of Work** (unidade de trabalho) anota tudo o que mudou e grava **de uma vez só**.

> [!analogia] O carrinho e a bibliotecária
>
> A bibliotecária é o **repositório**: “quero os livros da Clarice”. Ela traz. Se estavam no porão ou na estante, não é assunto seu. O carrinho é a **unidade de trabalho**: você anda pela livraria, põe um, tira outro, muda de ideia. Nada foi comprado. No caixa, passa **tudo junto**. Se o cartão falha, você não sai com metade dos livros.

```animacao
carrinho-e-bibliotecaria-java
```

## As duas ideias, sem banco

```java Unidade.java
record Livro(int numero, String titulo, boolean emprestado) { }

interface Livros {                                         // repositório: palavras do negócio
    Optional<Livro> comNumero(int numero);
    List<Livro> disponiveis();
    void guardar(Livro livro);
}

class Estante implements Livros {
    private final Map<Integer, Livro> gravados = new TreeMap<>();
    private final Map<Integer, Livro> mudancas = new TreeMap<>();     // unidade de trabalho

    public Optional<Livro> comNumero(int n) { return Optional.ofNullable(mudancas.getOrDefault(n, gravados.get(n))); }
    public List<Livro> disponiveis() { return gravados.values().stream().filter(l -> !l.emprestado()).toList(); }
    public void guardar(Livro l) { mudancas.put(l.numero(), l); }

    void trabalhar(Runnable trabalho) {
        try {
            trabalho.run();
            gravados.putAll(mudancas);
            IO.println("gravou " + mudancas.size() + " de uma vez");
        } catch (RuntimeException e) {
            IO.println("nada gravado: " + e.getMessage());
        } finally { mudancas.clear(); }
    }
}

void emprestar(Livros livros, int numero) {                // a regra só conhece a interface
    var l = livros.comNumero(numero).orElseThrow(() -> new IllegalArgumentException("não existe o " + numero));
    if (l.emprestado()) throw new IllegalStateException(l.titulo() + " já saiu");
    livros.guardar(new Livro(l.numero(), l.titulo(), true));
}

void main() {
    var estante = new Estante();
    estante.trabalhar(() -> { for (var t : List.of("Dom Casmurro", "Vidas Secas", "Iracema")) estante.guardar(new Livro(t.length(), t, false)); });

    estante.trabalhar(() -> { emprestar(estante, 7); emprestar(estante, 99); });
    IO.println("disponíveis: " + estante.disponiveis().size());

    estante.trabalhar(() -> { emprestar(estante, 7); emprestar(estante, 11); });
    IO.println("disponíveis: " + estante.disponiveis().size());
}
```

Rodando com `java Unidade.java`:

```text saída
gravou 3 de uma vez
nada gravado: não existe o 99
disponíveis: 3
gravou 2 de uma vez
disponíveis: 1
```

Na segunda vez, o livro 7 já estava no carrinho quando o 99 falhou. Voltou **tudo**: continuam três disponíveis.

## Com o JPA

Você já tem as duas coisas:

| Ideia | No Spring com JPA |
| --- | --- |
| Repositório | A interface que estende `Repository` ou `JpaRepository` |
| Carrinho | O `EntityManager`, que [vigia as entidades](/conceitos/estados-da-entidade-no-jpa) |
| Caixa | O `commit`, no fim do `@Transactional` |

É por isso que mudar uma entidade dentro de uma transação grava sozinho, sem `save`. O carrinho percebeu.

## Repositório ou DAO?

Um **DAO** pensa em **tabelas**: inserir, alterar, buscar por coluna. Um repositório pensa no **negócio**:

```java
// DAO
List<LivroRow> selectByStatusAndDate(int status, Date d);

// repositório
List<Livro> atrasadosEm(LocalDate dia);
```

E há um repositório por **conjunto** que se salva junto. `Pedidos` guarda o pedido com os seus itens. `ItensDoPedido` não precisa de um.

## Preciso escrever o meu?

- **Sistema simples:** use a interface do Spring Data direto. Já é um repositório
- **Regras ricas, separadas do banco:** escreva uma interface sua, com as suas palavras, e deixe o Spring Data atrás dela
- **Um `RepositorioGenerico<T>`** com `salvar`, `apagar` e `buscarTodos`: não. Ele permite apagar o que nunca deveria ser apagado e não diz nada sobre o negócio

- [ ] Os métodos têm nomes que a cantina entende
- [ ] Nada de SQL nem de `Page` do Spring na interface das regras
- [ ] A transação começa no caso de uso, e não em cada `salvar`
- [ ] Listas grandes têm limite

> [!nao] Repositório em memória
>
> A classe `Estante` serve de dublê para testar as regras. É mais fácil de ler que dez `when(...).thenReturn(...)`.

> [!atencao] Transação em cada passo
>
> Se cada `guardar` abre e fecha a sua transação, não há carrinho: é pagar livro por livro. A falha no terceiro deixa dois gravados.
