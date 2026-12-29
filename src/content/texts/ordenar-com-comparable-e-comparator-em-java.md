> [!definicao]
>
> Para ordenar objetos, o Java precisa saber **quem vem antes**. **`Comparator`** é uma regra **à parte**. **`Comparable`** é a regra que **mora na classe**, a sua ordem natural.

> [!analogia] A foto da turma
>
> Para a foto, a professora ordena por **altura**. Na chamada, por **nome**. Na entrega de medalhas, por **nota**. São as mesmas crianças, e a regra está **na cabeça da professora**. Já as páginas de um livro têm a sua ordem **impressa nelas**: ninguém pergunta qual é.

```animacao
foto-da-turma-java
```

## Comparator: a regra à parte

```java Foto.java
record Aluno(String nome, int altura, double nota) { }

void main() {
    var turma = new ArrayList<>(List.of(
        new Aluno("Rui", 140, 8), new Aluno("Bia", 132, 9.5),
        new Aluno("Eva", 140, 7), new Aluno("Ana", 128, 8)));

    turma.sort(Comparator.comparing(Aluno::nome));
    mostrar("nome  ", turma);

    turma.sort(Comparator.comparing(Aluno::nota).reversed());
    mostrar("nota  ", turma);

    turma.sort(Comparator.comparing(Aluno::altura).thenComparing(Aluno::nome));
    mostrar("altura", turma);
}

void mostrar(String regra, List<Aluno> turma) {
    var nomes = new ArrayList<String>();
    for (Aluno a : turma) nomes.add(a.nome());
    IO.println(regra + ": " + nomes);
}
```

Rodando com `java Foto.java`:

```text saída
nome  : [Ana, Bia, Eva, Rui]
nota  : [Bia, Ana, Rui, Eva]
altura: [Ana, Bia, Eva, Rui]
```

Leia em voz alta: “compare **pela** altura e, **depois**, pelo nome”. Eva e Rui têm 140, e o nome desempatou. `Aluno::nome` quer dizer “o método `nome` de Aluno”, e tem artigo próprio no módulo seguinte.

## Comparable: a regra impressa

Se há **uma** ordem óbvia, ponha na classe:

```java Pagina.java
record Versao(int maior, int menor) implements Comparable<Versao> {
    @Override
    public int compareTo(Versao outra) {
        if (maior != outra.maior) return Integer.compare(maior, outra.maior);
        return Integer.compare(menor, outra.menor);
    }
}

void main() {
    var versoes = new ArrayList<>(List.of(new Versao(2, 10), new Versao(1, 5), new Versao(2, 9)));
    Collections.sort(versoes);
    IO.println(versoes);
}
```

Rodando com `java Pagina.java`:

```text saída
[Versao[maior=1, menor=5], Versao[maior=2, menor=9], Versao[maior=2, menor=10]]
```

O número devolvido tem só um significado:

| Devolve | Quer dizer |
| --- | --- |
| Negativo | **Eu** venho antes |
| Zero | Empate |
| Positivo | **O outro** vem antes |

Textos, números e datas já têm a sua. Com ela, o objeto também funciona em `TreeSet` e `TreeMap`.

## Nunca subtraia

Muito tutorial faz `return this.valor - outro.valor;`. Olhe:

```java Subtrair.java
void main() {
    int a = 2_000_000_000, b = -2_000_000_000;
    IO.println("a - b = " + (a - b));
    IO.println("certo = " + Integer.compare(a, b));
}
```

Rodando com `java Subtrair.java`:

```text saída
a - b = -294967296
certo = 1
```

A conta estourou e deu negativo: “a vem antes de b”. **Errado**, e só com números grandes. `Integer.compare` não tem esse problema.

## Nulos

`Comparator.nullsLast(...)` põe quem não tem valor no fim, em vez de cair. Uma lista vinda de um banco costuma ter alguns.

- [ ] Uma ordem natural? `Comparable`. Várias? `Comparator`
- [ ] Usei `thenComparing` para empates
- [ ] Usei `compare`, e não subtração

> [!nao] reversed no fim inverte tudo
>
> Em `comparing(nota).thenComparing(nome).reversed()`, o nome também vira de Z a A. Para inverter só a nota, ponha `reversed()` logo depois dela.

> [!atencao] Acentos
>
> A ordem comum põe “Átila” **depois** de “Zeca”. Para nomes de pessoas, use `Collator.getInstance(Locale.of("pt", "BR"))` como comparador.
