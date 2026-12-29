> [!definicao]
>
> **`filter`** deixa passar só quem atende a uma condição. **`map`** troca cada item por **outro valor**. São as duas etapas que você mais vai usar.

> [!analogia] O porteiro e o fotógrafo
>
> Na entrada da festa, o **porteiro** olha o convite: quem não tem, volta. As pessoas que passam são **as mesmas** pessoas. Depois vem o **fotógrafo**: para cada pessoa que entra, sai uma **foto**. Entraram vinte pessoas, saíram vinte fotos. O porteiro muda **quantos**. O fotógrafo muda **o quê**.

```animacao
porteiro-e-fotografo-java
```

## Os dois juntos

```java Festa.java
record Aluno(String nome, int idade, double nota) { }

List<Aluno> turma = List.of(
    new Aluno("Bia", 11, 9.5), new Aluno("Rui", 12, 6), new Aluno("Ana", 11, 8),
    new Aluno("Eva", 12, 4.5), new Aluno("Lia", 11, 8));

void main() {
    IO.println(turma.stream()
        .filter(a -> a.nota() >= 7)
        .map(Aluno::nome)
        .toList());
}
```

Rodando com `java Festa.java`:

```text saída
[Bia, Ana, Lia]
```

Até o `map`, passam **alunos**. Depois dele, passam **textos**. Por isso a ordem importa: um `filter` por nota, depois do `map`, não teria mais nota para olhar.

| | `filter` | `map` |
| --- | --- | --- |
| Quantidade | Igual ou menor | **Igual** |
| Tipo | O mesmo | Pode mudar |
| Recebe | Uma pergunta | Uma transformação |

## O resto da caixa

```java Resto.java
record Aluno(String nome, int idade, double nota) { }

void main() {
    var turma = List.of(
        new Aluno("Bia", 11, 9.5), new Aluno("Rui", 12, 6), new Aluno("Ana", 11, 8),
        new Aluno("Eva", 12, 4.5), new Aluno("Lia", 11, 8));

    IO.println("Pódio: " + turma.stream()
        .sorted(Comparator.comparing(Aluno::nota).reversed().thenComparing(Aluno::nome))
        .limit(3)
        .map(Aluno::nome)
        .toList());

    IO.println("Idades: " + turma.stream().map(Aluno::idade).distinct().sorted().toList());

    IO.println("Página 2: " + turma.stream().skip(2).limit(2).map(Aluno::nome).toList());
}
```

Rodando com `java Resto.java`:

```text saída
Pódio: [Bia, Ana, Lia]
Idades: [11, 12]
Página 2: [Ana, Eva]
```

| Etapa | Faz |
| --- | --- |
| `sorted(regra)` | Ordena |
| `distinct()` | Tira repetidos, pelo `equals` |
| `limit(n)` | Só os primeiros n |
| `skip(n)` | Pula os primeiros n |
| `takeWhile(cond)` | Segue até a condição falhar |
| `peek(f)` | Espia, para entender o que passa |

`skip` com `limit` é a **paginação** dos sites: “mostrando de 21 a 40”.

## Perguntas no fim

```java Perguntas.java
void main() {
    var notas = List.of(9.5, 6.0, 8.0, 4.5);
    IO.println(notas.stream().anyMatch(n -> n < 5));
    IO.println(notas.stream().allMatch(n -> n < 5));
    IO.println(notas.stream().noneMatch(n -> n > 10));
    IO.println(notas.stream().filter(n -> n >= 7).count());
}
```

Rodando com `java Perguntas.java`:

```text saída
true
false
true
2
```

“Alguém abaixo de 5?”, “todos?”, “ninguém acima de 10?”, “quantos com 7 ou mais?”. As três primeiras param assim que sabem a resposta.

## Ordem que economiza

Filtre **antes** de ordenar e de transformar. Ordenar mil para depois ficar com dez é trabalho jogado fora.

- [ ] Sei o tipo que passa em cada linha
- [ ] Filtro primeiro
- [ ] `limit` vem **depois** do `sorted`

> [!nao] limit antes de sorted
>
> `limit(3).sorted()` pega três quaisquer e os ordena. O pódio pede o contrário.

> [!atencao] map que altera o objeto
>
> `map(a -> { a.setNota(10); return a; })` muda os alunos **originais**, no meio de algo que parecia só leitura. Crie um novo.
