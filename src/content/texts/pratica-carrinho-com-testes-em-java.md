> [!definicao]
>
> Vamos construir o **carrinho de compras** da cantina com TDD. A cada volta, um teste novo pede uma coisa, e o código cresce só o necessário.

> [!analogia] Montar o quebra-cabeça pela borda
>
> Ninguém começa pelo meio do céu azul. Primeiro as **bordas**, que são fáceis de reconhecer. Depois a parte com desenho. O céu fica por último. Aqui também: carrinho vazio e um item são as bordas. O cupom com limite é o céu.

```animacao
quebra-cabeca-java
```

## Primeiro, a lista

Antes de abrir o editor, escreva os casos em português:

- [ ] Carrinho vazio custa zero
- [ ] Um item custa o seu preço
- [ ] Três sucos custam três vezes o preço
- [ ] Adicionar o mesmo produto de novo soma a quantidade
- [ ] Quantidade zero ou negativa é recusada
- [ ] Cupom de 10% desconta dos produtos
- [ ] Entrega custa R$ 7,00 e é grátis a partir de R$ 50,00, depois do desconto

Surgiu uma dúvida? “A partir de 50 antes ou depois do desconto?” Você descobriu isso **agora**, e pode perguntar à Lia. Ela disse: depois.

## Voltas 1 a 3: as bordas

```java src/test/java/cantina/CarrinhoTest.java
package cantina;

import static org.assertj.core.api.Assertions.*;

import org.junit.jupiter.api.Test;

class CarrinhoTest {

    final Produto suco = new Produto("suco", 500);

    @Test
    void vazioCustaZero() {
        assertThat(new Carrinho().produtos()).isZero();
    }

    @Test
    void multiplicaPelaQuantidade() {
        var carrinho = new Carrinho();

        carrinho.adicionar(suco, 3);

        assertThat(carrinho.produtos()).isEqualTo(1500);
    }
}
```

Para passar, basta isto:

```java src/main/java/cantina/Produto.java
package cantina;

record Produto(String nome, int centavos) { }
```

```java src/main/java/cantina/Carrinho.java
package cantina;

class Carrinho {
    private int soma;

    void adicionar(Produto produto, int quantidade) {
        soma += produto.centavos() * quantidade;
    }

    int produtos() { return soma; }
}
```

Rodando com `java src/main/java/cantina/Carrinho.java`:

```text saída
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Um número só. Nem lista existe ainda, porque **nenhum teste pediu**.

## Voltas 4 e 5: a lista aparece

O próximo caso é “o mesmo produto soma a quantidade”. Agora precisamos lembrar de cada um. E chega o primeiro erro:

```java
@Test
void mesmoProdutoSomaAQuantidade() {
    var carrinho = new Carrinho();

    carrinho.adicionar(suco, 1);
    carrinho.adicionar(suco, 2);

    assertThat(carrinho.quantidadeDe(suco)).isEqualTo(3);
}

@ParameterizedTest
@ValueSource(ints = { 0, -1 })
void recusaQuantidadeInvalida(int quantidade) {
    var carrinho = new Carrinho();

    assertThatIllegalArgumentException()
        .isThrownBy(() -> carrinho.adicionar(suco, quantidade));
    assertThat(carrinho.produtos()).isZero();
}
```

A soma vira um `Map` de produto para quantidade. Os testes das voltas anteriores continuam valendo, e garantem que a troca não estragou nada.

## Voltas 6 e 7: cupom e entrega

O carrinho completo:

```java src/main/java/cantina/Carrinho.java
package cantina;

import java.util.LinkedHashMap;
import java.util.Map;

class Carrinho {
    private static final int ENTREGA = 700;
    private static final int ENTREGA_GRATIS_A_PARTIR_DE = 5000;

    private final Map<Produto, Integer> itens = new LinkedHashMap<>();
    private int descontoPorCento;

    void adicionar(Produto produto, int quantidade) {
        if (quantidade <= 0) throw new IllegalArgumentException("quantidade inválida: " + quantidade);
        itens.merge(produto, quantidade, Integer::sum);
    }

    void aplicarCupomDe(int porCento) {
        if (porCento < 1 || porCento > 100) throw new IllegalArgumentException("cupom inválido: " + porCento);
        descontoPorCento = porCento;
    }

    int quantidadeDe(Produto produto) { return itens.getOrDefault(produto, 0); }

    int produtos() {
        int cheio = itens.entrySet().stream()
            .mapToInt(item -> item.getKey().centavos() * item.getValue())
            .sum();
        return cheio - cheio * descontoPorCento / 100;
    }

    int entrega() {
        if (itens.isEmpty() || produtos() >= ENTREGA_GRATIS_A_PARTIR_DE) return 0;
        return ENTREGA;
    }

    int total() { return produtos() + entrega(); }
}
```

E todos os testes:

```java src/test/java/cantina/CarrinhoTest.java
package cantina;

import static org.assertj.core.api.Assertions.*;

import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.*;

class CarrinhoTest {

    final Produto suco = new Produto("suco", 500);
    final Carrinho carrinho = new Carrinho();

    @Test
    void vazioCustaZeroENaoTemEntrega() {
        assertThat(carrinho.total()).isZero();
    }

    @Test
    void multiplicaPelaQuantidade() {
        carrinho.adicionar(suco, 3);

        assertThat(carrinho.produtos()).isEqualTo(1500);
    }

    @Test
    void mesmoProdutoSomaAQuantidade() {
        carrinho.adicionar(suco, 1);
        carrinho.adicionar(suco, 2);

        assertThat(carrinho.quantidadeDe(suco)).isEqualTo(3);
    }

    @ParameterizedTest
    @ValueSource(ints = { 0, -1 })
    void recusaQuantidadeInvalida(int quantidade) {
        assertThatIllegalArgumentException().isThrownBy(() -> carrinho.adicionar(suco, quantidade));
        assertThat(carrinho.produtos()).isZero();
    }

    @ParameterizedTest(name = "{0} sucos, cupom {1}% -> {2}")
    @CsvSource({
        " 9,  0, 5200",
        "10,  0, 5000",
        "11, 10, 5650",
        "12, 10, 5400"
    })
    void entregaGratisContaDepoisDoDesconto(int sucos, int cupom, int total) {
        carrinho.adicionar(suco, sucos);
        if (cupom > 0) carrinho.aplicarCupomDe(cupom);

        assertThat(carrinho.total()).isEqualTo(total);
    }

    @ParameterizedTest
    @ValueSource(ints = { 0, 101, -5 })
    void recusaCupomInvalido(int porCento) {
        assertThatIllegalArgumentException().isThrownBy(() -> carrinho.aplicarCupomDe(porCento));
    }
}
```

Rodando com `java src/test/java/cantina/CarrinhoTest.java`:

```text saída
Running cantina.CarrinhoTest
Tests run: 12, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.CarrinhoTest
Tests run: 12, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

Confira na mão a linha dos 11 sucos: 5500 menos 10% dá 4950. Não chegou a 5000, então paga 700 de entrega: 5650. Foi a pergunta que você fez à Lia lá no começo.

O JUnit cria um objeto de teste novo para cada caso, então o campo `carrinho` começa **sempre vazio**.

## O que sobrou de brinde

Apague a classe `Carrinho` da memória e leia só os nomes dos testes. Dá para saber todas as regras. Isso é documentação que **não envelhece**, porque falha quando mente.

## Desafios

1. Cupom de valor fixo: R$ 5,00 a menos, sem deixar negativo
2. Remover um produto, e o que fazer se ele não está lá
3. Rodar o PIT e ver se algum mutante sobrevive
4. Uma propriedade: o total nunca é negativo, para qualquer combinação

- [ ] Escrevi a lista antes do código
- [ ] Vi cada teste falhar antes de passar
- [ ] As bordas (zero, 5000, 100%) têm teste

> [!nao] Um if no teste
>
> Há um `if (cupom > 0)` no teste da entrega. É pequeno e deixa a tabela limpa, mas é o limite. Se crescesse mais, seriam dois testes.

> [!atencao] Pular para o carrinho completo
>
> Quem copia a versão final não treinou nada. Feche este artigo na volta 3, tente as outras sozinho e volte para comparar.
