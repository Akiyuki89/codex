> [!definicao]
>
> **Strategy** (estratégia) é passar para um código o **jeito** de fazer uma parte dele. O resto continua igual, e o jeito pode ser trocado.

> [!analogia] O juiz do concurso de tortas
>
> O concurso é sempre o mesmo: chegam as tortas, dão-se notas, ganha a maior. O que muda é **o critério**. Hoje é sabor. Amanhã, beleza. Na festa das crianças, quantidade de granulado. Ninguém monta um concurso novo para cada critério. Entrega um **papel** ao juiz: “use este”.

```animacao
juiz-das-tortas-java
```

## Você já usa

```java Tortas.java
record Torta(String nome, int sabor, int beleza, int granulado) { }

Torta vencedora(List<Torta> tortas, ToIntFunction<Torta> criterio) {
    return tortas.stream().max(Comparator.comparingInt(criterio)).orElseThrow();
}

void main() {
    var tortas = List.of(new Torta("limão", 9, 6, 0), new Torta("morango", 7, 10, 2), new Torta("brigadeiro", 8, 5, 10));

    IO.println("sabor:     " + vencedora(tortas, Torta::sabor).nome());
    IO.println("beleza:    " + vencedora(tortas, Torta::beleza).nome());
    IO.println("crianças:  " + vencedora(tortas, t -> t.granulado() * 2 + t.sabor()).nome());
}
```

Rodando com `java Tortas.java`:

```text saída
sabor:     limão
beleza:    morango
crianças:  brigadeiro
```

`vencedora` não sabe o que é sabor nem beleza. Recebeu um **critério**. Todo `list.sort(...)` que você já escreveu é isso.

Antes das lambdas, cada critério era uma classe em um arquivo. O padrão é o mesmo, e a cerimônia acabou.

## Uma lista fixa: enum

Quando as opções são conhecidas e têm nome, junte tudo:

```java Frete.java
enum Frete {
    BICICLETA("de bicicleta", km -> 300 + 100 * km),
    MOTO("de moto", km -> 500 + 150 * km),
    RETIRADA("você busca", km -> 0);

    private final String texto;
    private final IntUnaryOperator preco;

    Frete(String texto, IntUnaryOperator preco) { this.texto = texto; this.preco = preco; }

    int preco(int km) { return preco.applyAsInt(km); }
    String texto() { return texto; }
}

void main() {
    for (var f : Frete.values()) IO.println(String.format(Locale.of("pt", "BR"), "%-13s R$ %5.2f", f.texto(), f.preco(4) / 100.0));
    IO.println(Frete.valueOf("MOTO").preco(10));
}
```

Rodando com `java Frete.java`:

```text saída
de bicicleta  R$  7,00
de moto       R$ 11,00
você busca    R$  0,00
2000
```

Nenhum `switch`. Um frete novo é uma linha nova, e quem mostra a lista na tela já o inclui. E `valueOf` transforma o texto que veio do banco na estratégia certa.

## Precisa de ajuda: bean

Se a estratégia chama um banco ou outro serviço, ela é uma classe do Spring. Dê um nome a cada uma e peça um **mapa**:

```java
interface Pagamento { Recibo pagar(int centavos); }

@Component("pix")     class Pix     implements Pagamento { ... }
@Component("cartao")  class Cartao  implements Pagamento { ... }

@Service
class Caixa {
    private final Map<String, Pagamento> formas;       // o Spring preenche
    Caixa(Map<String, Pagamento> formas) { this.formas = formas; }

    Recibo cobrar(String forma, int centavos) {
        var p = formas.get(forma);
        if (p == null) throw new FormaDesconhecida(forma);
        return p.pagar(centavos);
    }
}
```

## Qual formato

| A estratégia... | Formato |
| --- | --- |
| É uma conta curta, usada ali | Lambda |
| Faz parte de uma lista com nomes | `enum` |
| Depende de outros objetos | Classe ou bean |
| Só tem dois casos, que nunca mudaram | Um `if` |

- [ ] O que varia está separado do que é fixo
- [ ] O caso desconhecido dá um erro claro
- [ ] Cada estratégia tem o seu teste
- [ ] Um `if` simples não resolveria melhor

> [!nao] Dar nome ao tipo
>
> `ToIntFunction<Torta>` serve. Mas, se o critério aparece em vários lugares, uma `interface Criterio` com um método ensina mais a quem lê, e ainda aceita lambda.

> [!atencao] Lambda de vinte linhas
>
> Se a estratégia cresceu, dê a ela um método com nome e passe `this::descontoDeFeriado`. Fica legível e dá para testar.
