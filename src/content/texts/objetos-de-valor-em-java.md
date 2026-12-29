> [!definicao]
>
> Um **objeto de valor** (*value object*) não tem identidade: ele **é** o que contém. Dois com o mesmo conteúdo são iguais e trocáveis. Em Java, o `record` entrega isso pronto.

> [!analogia] A nota de dez reais
>
> Você empresta dez reais para a Bia. Amanhã, ela devolve **outra** nota. Você reclama que não é a mesma? Claro que não: dez reais são dez reais. Agora empreste a sua **bicicleta** e receba outra, igualzinha. Aí sim: “cadê a *minha*?”. A nota é um objeto de valor. A bicicleta é uma entidade. A pergunta que separa os dois é sempre essa: importa **qual**?

```animacao
nota-de-dez-reais-java
```

## Dinheiro

```java src/main/java/cantina/dominio/Dinheiro.java
package cantina.dominio;

public record Dinheiro(int centavos) {
    public static final Dinheiro ZERO = new Dinheiro(0);

    public Dinheiro {
        if (centavos < 0) throw new RegraQuebrada("dinheiro não pode ser negativo");
    }

    public Dinheiro mais(Dinheiro outro) { return new Dinheiro(Math.addExact(centavos, outro.centavos)); }
    public Dinheiro vezes(int n)         { return new Dinheiro(Math.multiplyExact(centavos, n)); }

    @Override public String toString() { return "R$ %d,%02d".formatted(centavos / 100, centavos % 100); }
}
```

```java src/main/java/cantina/dominio/Item.java
package cantina.dominio;

public record Item(String nome, int quantidade, Dinheiro preco) {
    public Item {
        if (nome == null || nome.isBlank()) throw new RegraQuebrada("item sem nome");
        if (quantidade < 1) throw new RegraQuebrada("quantidade precisa ser 1 ou mais");
    }
    public Dinheiro total() { return preco.vezes(quantidade); }
}
```

```java src/main/java/cantina/Provar.java
package cantina;

import cantina.dominio.*;
import java.util.stream.Stream;

class Provar {
    public static void main(String[] args) {
        var a = new Dinheiro(1000);
        var b = new Dinheiro(1000);
        System.out.println("iguais? " + a.equals(b));
        System.out.println("quantos diferentes? " + Stream.of(a, b).distinct().count());

        var soma = a.mais(b);
        System.out.println(a + " continua " + a + ", e a soma é " + soma);

        try { new Dinheiro(-1); } catch (RegraQuebrada e) { System.out.println(e.getMessage()); }
        try { new Dinheiro(Integer.MAX_VALUE).mais(a); } catch (ArithmeticException e) { System.out.println("grande demais: " + e.getMessage()); }
    }
}
```

Rodando com `java src/main/java/cantina/Provar.java`:

```text saída
iguais? true
quantos diferentes? 1
R$ 10,00 continua R$ 10,00, e a soma é R$ 20,00
dinheiro não pode ser negativo
grande demais: integer overflow
```

Quatro qualidades, e o `record` deu três de graça:

- **Igual pelo conteúdo.** `equals` e `hashCode` já vêm certos
- **Não muda.** `mais` devolve **outro** dinheiro, e o primeiro continua como estava
- **Confere ao nascer.** Não existe dinheiro negativo em lugar nenhum do sistema
- **Sabe fazer as suas contas.** Ninguém soma centavos com quantidade por engano, e o `addExact` avisa quando o número estoura

## O que merece virar um

Procure textos e números que têm **regra**:

| Hoje | Regra escondida | Objeto |
| --- | --- | --- |
| `String cpf` | Onze dígitos, dois conferem os outros | `Cpf` |
| `String email` | Tem arroba, sem espaço | `Email` |
| `LocalDate de, ate` | O fim não vem antes do começo | `Periodo` |
| `int nota` | De 0 a 10 | `Nota` |
| `double valor` | Não é negativo, tem moeda | `Dinheiro` |

O `Periodo` é um bom exemplo do ganho: “estes dois se sobrepõem?” vira `a.cruza(b)`, escrito e testado **uma** vez.

## Limpar ao nascer

O construtor compacto pode arrumar antes de guardar:

```java
public record Email(String valor) {
    public Email {
        valor = valor.strip().toLowerCase();
        if (!valor.matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+")) throw new RegraQuebrada("e-mail inválido");
    }
}
```

Agora ` Bia@Exemplo.com ` e `bia@exemplo.com` são o **mesmo** e-mail, e um cadastro repetido não passa.

## E na borda?

Na API e no banco, continuam textos e números. A conversa entre os dois lados é trabalho dos adaptadores: `new Dinheiro(i.centavos())` na entrada, `preco().centavos()` na saída.

- [ ] Um texto com regra virou um tipo
- [ ] Todos são `record`, sem nada que mude por dentro
- [ ] As contas moram no próprio objeto
- [ ] O construtor recusa o que não presta

> [!nao] Custa caro criar tantos?
>
> Quase nunca. Objetos pequenos que vivem pouco são o que o coletor de lixo do Java faz melhor. Meça antes de se preocupar.

> [!atencao] Lista dentro do record
>
> `record Pedido(List<Item> itens)` guarda a **mesma** lista que recebeu, e quem a criou ainda pode mudá-la. Copie no construtor: `itens = List.copyOf(itens);`.
