> [!definicao]
>
> O **`_`**, sublinhado sozinho, ocupa o lugar de um valor que **existe, mas não será usado**. Não dá para ler o que há nele, e é essa a ideia.

> [!analogia] O recado do porteiro
>
> “Passou aqui um **moço**, deixou uma caixa para você e disse que volta às cinco.” O nome do moço? Não importa, e o porteiro nem finge que importa. Se ele dissesse “um moço chamado **Astolfo**”, você ficaria pensando: devo conhecer? Tem a ver comigo? O “um moço” poupa essa dúvida.

```animacao
recado-do-porteiro-java
```

## No padrão

```java Porteiro.java
record Pedido(String cliente, int mesa, int total) { }

void main() {
    Object coisa = new Pedido("Bia", 4, 120);

    if (coisa instanceof Pedido(var cliente, _, _)) {
        IO.println("É da " + cliente);
    }
}
```

Rodando com `java Porteiro.java`:

```text saída
É da Bia
```

Mesa e total estão lá. Só não interessam aqui, e quem lê vê isso **na hora**.

## Só o tipo

```java Tipo.java
sealed interface Pagamento { }
record Pix(String chave) implements Pagamento { }
record Dinheiro(int notas) implements Pagamento { }
record Cartao(String final4, int parcelas) implements Pagamento { }

int taxa(Pagamento p) {
    return switch (p) {
        case Pix _, Dinheiro _ -> 0;
        case Cartao(_, var parcelas) -> parcelas * 2;
    };
}

void main() {
    IO.println(taxa(new Pix("bia@exemplo.com")));
    IO.println(taxa(new Cartao("1234", 3)));
}
```

Rodando com `java Tipo.java`:

```text saída
0
6
```

Repare em `case Pix _, Dinheiro _`. Dois tipos no mesmo caso só são possíveis **porque** nenhum tem nome: se houvesse, o nome seria de qual dos dois?

## Em outros lugares

```java Outros.java
void main() {
    int voltas = 0;
    for (String _ : List.of("a", "b", "c")) {
        voltas++;
    }
    IO.println(voltas);

    try {
        Integer.parseInt("abc");
    } catch (NumberFormatException _) {
        IO.println("Isso não é número");
    }
}
```

Rodando com `java Outros.java`:

```text saída
3
Isso não é número
```

No laço, importa **quantos** são. No `catch`, que trata erros e tem módulo próprio, importa **que** falhou.

| Lugar | Exemplo |
| --- | --- |
| Padrão | `Pedido(var cliente, _, _)` |
| Laço | `for (var _ : lista)` |
| Erro esperado | `catch (NumberFormatException _)` |
| Lambda | `(_, valor) -> valor` |

## Não é um nome

```java Ler.java
void main() {
    int _ = 7;
    IO.println(_);
}
```

Rodando com `java Ler.java`:

```text saída
Ler.java:3: error: underscore not allowed here
    IO.println(_);
               ^
1 error
error: compilation failed
```

Dá para declarar, e não dá para ler. É a diferença para os velhos `ignorado` e `x`, que qualquer um podia usar por engano.

- [ ] Usei `_` para o que não interessa
- [ ] O que descarto, descarto de propósito
- [ ] Não escondi um erro importante

> [!nao] Calar todos os erros
>
> `catch (Exception _) { }` joga fora qualquer problema, inclusive os que você nem imaginava. Só para erro **específico** e esperado.

> [!atencao] Código com nome de versão antiga
>
> Até o Java 8, `_` era um nome comum. Projetos muito antigos podem usar, e não compilam mais: basta renomear.
