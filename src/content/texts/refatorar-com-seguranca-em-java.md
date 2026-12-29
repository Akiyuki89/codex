> [!definicao]
>
> **Refatorar** é mudar a **estrutura** do código sem mudar o que ele **faz**. Para quem usa, nada aconteceu. Para quem lê, tudo ficou mais fácil.

> [!analogia] O alfaiate e os alfinetes
>
> Para apertar um paletó, ele não corta o tecido e torce. Põe **alfinetes**, pede que você se olhe no espelho, ajusta mais um. Só costura quando está certo. Se um alfinete ficou ruim, tira **aquele**. Quem corta tudo de uma vez descobre no fim que a manga ficou curta, e não sabe em qual corte errou. O teste é o espelho, e o passo pequeno é o alfinete.

```animacao
alfinetes-do-alfaiate-java
```

## Antes de mexer: o espelho

O código velho não tem testes, e ninguém lembra de todas as regras. Não tente descobrir o que ele **deveria** fazer. Anote o que ele **faz**:

```java Velho.java
class Velho {
    static String nota(String n, int q, int p, String t) {
        int v = q * p;
        if (t.equals("A")) { if (v > 10000) { v = v - v / 10; } }
        if (t.equals("F")) { v = v / 2; }
        String s = "";
        if (v < 1000) { s = " + taxa"; v = v + 200; }
        return n + ": " + v + s;
    }
}
```

```java Novo.java
class Novo {
    enum Tipo {
        ALUNO { int desconto(int valor) { return valor > 10_000 ? valor / 10 : 0; } },
        FUNCIONARIO { int desconto(int valor) { return valor - valor / 2; } },
        OUTRO { int desconto(int valor) { return 0; } };

        abstract int desconto(int valor);

        static Tipo de(String letra) {
            return switch (letra) { case "A" -> ALUNO; case "F" -> FUNCIONARIO; default -> OUTRO; };
        }
    }

    private static final int MINIMO_SEM_TAXA = 1_000;
    private static final int TAXA = 200;

    static String nota(String nome, int quantidade, int preco, String letra) {
        int bruto = quantidade * preco;
        int valor = bruto - Tipo.de(letra).desconto(bruto);
        boolean pagaTaxa = valor < MINIMO_SEM_TAXA;
        return nome + ": " + (pagaTaxa ? valor + TAXA + " + taxa" : valor);
    }
}
```

Agora o espelho. Um programa que passa **milhares** de combinações pelos dois e compara:

```java Espelho.java
void main() {
    int provas = 0, diferentes = 0;
    for (String t : List.of("A", "F", "X", ""))
        for (int q = 0; q <= 60; q++)
            for (int p : new int[] {0, 1, 99, 333, 500, 999, 1000, 1001}) {
                provas++;
                String a = Velho.nota("x", q, p, t), b = Novo.nota("x", q, p, t);
                if (!a.equals(b) && diferentes++ < 3) IO.println("tipo " + t + ", " + q + " x " + p + ": " + a + " / " + b);
            }
    IO.println(provas + " provas, " + diferentes + " diferenças");
}
```

Rodando com `java Espelho.java`:

```text saída
1952 provas, 0 diferenças
(com um engano de propósito, >= no lugar de >)
tipo A, 10 x 1000: x: 10000 / x: 9000
tipo A, 20 x 500: x: 10000 / x: 9000
1952 provas, 2 diferenças
```

Na segunda vez, trocamos um `>` por `>=`, de propósito. O espelho mostrou **onde**. É o tipo de engano que ninguém vê lendo.

## Um passo de cada vez

O caminho do velho ao novo não foi um salto. Foram passos, com o espelho entre eles:

1. Dar nome às variáveis
2. Dar nome aos números
3. Trocar as letras por um `enum`
4. Mover cada desconto para o seu tipo
5. Separar a taxa

Cada um leva um minuto. Se o espelho reclamar, desfaça **aquele** e tente de novo.

## Deixe a IDE fazer

| Atalho no IntelliJ | Faz |
| --- | --- |
| `Shift+F6` | Renomear em todos os lugares |
| `Ctrl+Alt+M` | Extrair um método |
| `Ctrl+Alt+V` | Extrair uma variável |
| `Ctrl+Alt+C` | Extrair uma constante |
| `Ctrl+Alt+N` | O contrário: juntar de volta |

Ela mexe em cem arquivos sem errar um. Você, com localizar e substituir, não.

## Dois chapéus

Com um chapéu, você **muda o que faz**. Com o outro, **muda a forma**. Nunca use os dois ao mesmo tempo. Achou um defeito enquanto refatorava? Anote, termine, faça o commit. Depois, troque de chapéu.

- [ ] Há um teste que falharia se eu errasse
- [ ] Cada passo compila e passa
- [ ] O commit não mistura forma e regra
- [ ] Paro quando o próximo pedido já ficou fácil

> [!nao] Quando vale a pena
>
> Logo **antes** de mexer: “deixe a mudança fácil, e depois faça a mudança fácil”. Código feio que ninguém toca há três anos pode continuar feio.

> [!atencao] Reescrever do zero
>
> “É mais rápido fazer outro.” Quase nunca é. O velho contém anos de casos estranhos que só ele sabe. Troque por partes, com os dois funcionando lado a lado.
