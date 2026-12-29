> [!definicao]
>
> Vamos montar um **índice**, como o do fim dos livros: cada palavra, quantas vezes aparece e em quais linhas. Usa `Map`, `Set`, `List` e ordenação no mesmo programa.

> [!analogia] O fim do livro de culinária
>
> Quer uma receita com **abóbora**? Você não folheia 300 páginas. Vai ao fim: “abóbora: 12, 87, 203”. Alguém já leu o livro inteiro **uma vez** e anotou onde está cada coisa. Um buscador como o Google começa exatamente assim.

```animacao
indice-do-livro-java
```

## O texto

```java Indice.java
String texto = """
    A Lia abriu a cantina cedo.
    A cantina tem coxinha, suco e bolo.
    Bia pediu suco. Rui pediu coxinha e suco!
    A Lia fechou a cantina tarde.
    """;

Set<String> semGraca = Set.of("a", "e", "o", "de", "tem");

class Anotacao {
    private int vezes = 0;
    private final Set<Integer> linhas = new TreeSet<>();

    void ver(int linha) {
        vezes++;
        linhas.add(linha);
    }

    int vezes() { return vezes; }

    @Override public String toString() { return vezes + "x, linhas " + linhas; }
}

Map<String, Anotacao> indexar(String texto) {
    Map<String, Anotacao> indice = new TreeMap<>();
    int numero = 0;
    for (String linha : texto.lines().toList()) {
        numero++;
        for (String palavra : linha.toLowerCase().split("[^\\p{L}]+")) {
            if (palavra.isEmpty() || semGraca.contains(palavra)) continue;
            indice.computeIfAbsent(palavra, p -> new Anotacao()).ver(numero);
        }
    }
    return indice;
}

void main() {
    var indice = indexar(texto);

    for (var par : indice.entrySet()) {
        IO.println(par.getKey() + ": " + par.getValue());
    }

    var ordem = new ArrayList<>(indice.entrySet());
    ordem.sort(Comparator.comparing((Map.Entry<String, Anotacao> e) -> e.getValue().vezes()).reversed());
    IO.println();
    IO.println("Mais usadas:");
    for (var par : ordem.subList(0, 3)) {
        IO.println("  " + par.getKey() + " " + par.getValue().vezes());
    }
}
```

Rodando com `java Indice.java`:

```text saída
abriu: 1x, linhas [1]
bia: 1x, linhas [3]
bolo: 1x, linhas [2]
cantina: 3x, linhas [1, 2, 4]
cedo: 1x, linhas [1]
coxinha: 2x, linhas [2, 3]
fechou: 1x, linhas [4]
lia: 2x, linhas [1, 4]
pediu: 2x, linhas [3]
rui: 1x, linhas [3]
suco: 3x, linhas [2, 3]
tarde: 1x, linhas [4]

Mais usadas:
  cantina 3
  suco 3
  coxinha 2
```

## Por que cada coleção

| Onde | Coleção | Por quê |
| --- | --- | --- |
| O índice | `TreeMap` | Achar pela palavra, em ordem alfabética |
| As linhas | `TreeSet` | “suco” apareceu **duas vezes na linha 3**, e o 3 saiu uma vez |
| Sem graça | `Set` | Só pergunta “está aqui?” |
| Ranking | `ArrayList` | Mapa não se ordena pelo **valor** |

A última é uma dúvida clássica. O `TreeMap` ordena pela chave, e nunca pelo valor. Para um ranking, copie os pares para uma lista e ordene a lista.

## As linhas difíceis

- `split("[^\\p{L}]+")`: corte onde houver algo que **não é letra**. O `\\p{L}` inclui letras acentuadas; com `[^a-z]`, “pão” viraria “p” e “o”
- `computeIfAbsent(...)`: primeira vez que vejo a palavra? Crie a anotação. Depois, **veja**
- `subList(0, 3)`: os três primeiros. Se houver menos de três, cai. Arrume no desafio 1

## Desafios

1. Proteja o `subList` com `Math.min(3, ordem.size())`
2. No empate, desempate pela ordem alfabética, com `thenComparing`
3. Escreva `buscar("coxinha")`, que mostra **as linhas inteiras** em que ela aparece
4. Busque duas palavras: só as linhas que têm **as duas**. Dica: `retainAll`

O quarto desafio é, em miniatura, o que um buscador faz.

- [ ] Sei justificar cada coleção
- [ ] Testei com texto vazio
- [ ] Testei com acento e pontuação

> [!nao] Contar “Suco” e “suco” separados
>
> Sem `toLowerCase`, o começo de cada frase cria uma palavra nova. Limpe **antes** de guardar, em um lugar só.

> [!atencao] Texto gigante
>
> Aqui o texto inteiro está na memória. Um arquivo de 5 GB não cabe. No módulo de arquivos, você lê **uma linha por vez**, e o resto deste programa continua igual.
