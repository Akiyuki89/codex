> [!definicao]
>
> **Template Method** é um método que fixa a **ordem dos passos** e deixa alguns em branco. **Chain of Responsibility** é uma **fila** de peças em que cada uma trata o pedido, recusa ou passa para a próxima.

> [!analogia] A coreografia da quadrilha
>
> A quadrilha tem ordem: entrada, caminho da roça, túnel, despedida. **Ninguém muda a ordem.** Cada par escolhe a roupa e o jeito de girar. É o Template. Agora, a **reclamação na escola**: você fala com o professor. Se ele resolve, acabou. Se não, leva à coordenadora. Se ela não pode, ao diretor. É a corrente: cada um resolve ou **passa adiante**.

```animacao
coreografia-da-quadrilha-java
```

## O roteiro com lacunas

O jeito clássico, com herança:

```java Roteiro.java
abstract class Relatorio {
    final String gerar() {                             // final: a ordem não muda
        return titulo() + "\n" + "-".repeat(titulo().length()) + "\n" + corpo() + "\n" + rodape();
    }
    protected abstract String titulo();
    protected abstract String corpo();
    protected String rodape() { return "cantina da Lia"; }        // já vem preenchida
}

class DoDia extends Relatorio {
    protected String titulo() { return "Vendas de hoje"; }
    protected String corpo()  { return "41 pedidos"; }
}

// o mesmo, sem herança
String gerar(String titulo, Supplier<String> corpo) {
    return titulo + "\n" + "-".repeat(titulo.length()) + "\n" + corpo.get() + "\n" + "cantina da Lia";
}

void main() {
    IO.println(new DoDia().gerar());
    IO.println();
    IO.println(gerar("Estoque", () -> "farinha: 3 kg"));
}
```

Rodando com `java Roteiro.java`:

```text saída
Vendas de hoje
--------------
41 pedidos
cantina da Lia

Estoque
-------
farinha: 3 kg
cantina da Lia
```

Com **uma** ou duas lacunas, a versão com lambda é mais leve. Com muitas, a classe organiza melhor.

Você usa roteiros prontos sem saber: `JdbcTemplate` e `TransactionTemplate` abrem, conferem, fecham e devolvem. Você só preenche o meio. É a melhor forma de garantir que ninguém **esqueça de fechar**.

## A fila que passa adiante

```java Corrente.java
record Pedido(String cliente, int total, boolean logado) { }

interface Passo { Optional<String> recusar(Pedido p); }

class Corrente {
    private final List<Passo> passos;
    Corrente(Passo... passos) { this.passos = List.of(passos); }

    String conferir(Pedido p) {
        return passos.stream()
            .map(x -> x.recusar(p))
            .flatMap(Optional::stream)
            .findFirst()                               // o primeiro que recusar encerra
            .orElse("aceito");
    }
}

Optional<String> seNao(boolean certo, String motivo) { return certo ? Optional.empty() : Optional.of(motivo); }

void main() {
    var corrente = new Corrente(
        p -> seNao(p.logado(), "entre na sua conta"),
        p -> seNao(p.total() > 0, "pedido vazio"),
        p -> { IO.println("  (consultou o limite, que é caro)"); return seNao(p.total() <= 50_000, "acima do limite"); });

    IO.println(corrente.conferir(new Pedido("Rui", 0, false)));
    IO.println(corrente.conferir(new Pedido("Bia", 90_000, true)));
    IO.println(corrente.conferir(new Pedido("Eva", 2_850, true)));
}
```

Rodando com `java Corrente.java`:

```text saída
entre na sua conta
  (consultou o limite, que é caro)
acima do limite
  (consultou o limite, que é caro)
aceito
```

Para o Rui, a consulta cara **nem aconteceu**. Ponha as conferências baratas primeiro.

É assim que os [filtros do Spring Security](/conceitos/cadeia-de-filtros-do-spring-security) e os filtros dos Servlets funcionam. Lá, cada elo recebe também a corrente e chama `chain.doFilter(...)`. Isso permite fazer algo **antes e depois**, como medir o tempo.

## O fim da fila

Todos passaram adiante, e ninguém tratou. E agora? Decida **de propósito**:

| Tipo de corrente | No fim, sem ninguém |
| --- | --- |
| Conferências, como a de cima | Aceito |
| Permissões | **Recusado** |
| Quem sabe ler este arquivo? | Erro claro |

Uma corrente de permissões que termina em “aceito” é um buraco: basta esquecer uma regra.

- [ ] O roteiro é `final`
- [ ] Há poucas lacunas, com nomes claros
- [ ] A ordem da corrente está escrita em um lugar só
- [ ] O fim da fila foi decidido e testado

> [!nao] Qual dos dois?
>
> Todos os passos acontecem, em ordem fixa? Template. Alguém pode parar no meio? Corrente.

> [!atencao] Lacuna que precisa do pai
>
> “Ao sobrescrever `salvar`, não esqueça de chamar `super.salvar()`.” Alguém vai esquecer. Deixe o fixo no pai, com `final`, e chame uma lacuna separada: `depoisDeSalvar()`.
