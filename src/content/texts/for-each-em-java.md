> [!definicao]
>
> O **for-each** percorre uma coleção de itens e entrega **um por vez**. Não há contador: você diz de onde pegar e que nome dar a cada um.

> [!analogia] Distribuir as provas
>
> A professora tem uma **pilha de provas**. Ela não pensa “agora a de número 14”. Só pega **a próxima**, entrega, pega a próxima, até a pilha acabar. Não erra a conta, porque **não está contando**. Mas, se alguém pergunta “qual era a posição da minha?”, ela não sabe dizer.

```animacao
distribuir-as-provas-java
```

## A forma

```java Provas.java
void main() {
    String[] alunos = {"Bia", "Rui", "Ana"};

    for (String aluno : alunos) {
        IO.println("Prova de " + aluno);
    }
}
```

Rodando com `java Provas.java`:

```text saída
Prova de Bia
Prova de Rui
Prova de Ana
```

Os dois pontos se leem como **em**: “para cada `aluno` **em** `alunos`”.

O nome no singular e a coleção no plural ajudam muito a leitura.

## Comparado ao for comum

```java
for (int i = 0; i < alunos.length; i++) {
    String aluno = alunos[i];
    IO.println("Prova de " + aluno);
}
```

Faz o mesmo e traz três chances de errar: começar em 1, usar `<=`, trocar o nome do contador. O for-each elimina as três.

## Somar, contar, procurar

```java Notas.java
void main() {
    double[] notas = {7.5, 4.0, 9.0, 5.5};
    double soma = 0;
    int aprovados = 0;
    double maior = notas[0];

    for (double nota : notas) {
        soma += nota;
        if (nota >= 6) aprovados++;
        if (nota > maior) maior = nota;
    }

    IO.println("Média: " + soma / notas.length);
    IO.println("Aprovados: " + aprovados);
    IO.println("Maior: " + maior);
}
```

Rodando com `java Notas.java`:

```text saída
Média: 6.5
Aprovados: 2
Maior: 9.0
```

`maior` começa com a **primeira nota**, e não com zero. Se todas fossem negativas, como temperaturas, zero daria uma resposta que nem está na lista.

## Trocar a variável não troca o item

```java Aumento.java
void main() {
    int[] precos = {7, 5};

    for (int preco : precos) {
        preco = preco + 1;
    }
    IO.println(precos[0] + " e " + precos[1]);

    for (int i = 0; i < precos.length; i++) {
        precos[i] = precos[i] + 1;
    }
    IO.println(precos[0] + " e " + precos[1]);
}
```

Rodando com `java Aumento.java`:

```text saída
7 e 5
8 e 6
```

`preco` é uma **cópia** de cada valor. Mexer nela não toca no array. Para alterar os itens, use a posição.

## Qual usar

| Preciso | Use |
| --- | --- |
| Passar por todos | **for-each** |
| Saber a posição | `for` |
| Alterar os itens do array | `for` |
| Ir de trás para a frente, ou pular | `for` |

**Decisão rápida**

```fluxo
Preciso do número da posição?
Não: for-each
Sim: for
```

Ele funciona com arrays e com as **coleções**, como listas e conjuntos, que você vai conhecer mais adiante.

- [ ] Leio os dois pontos como “em”
- [ ] É a minha primeira escolha para percorrer
- [ ] Sei por que o preço não mudou

> [!nao] Criar um contador ao lado
>
> Se você escreveu `int i = 0;` antes e `i++` dentro, está refazendo o `for` comum à mão. Use logo ele.

> [!atencao] Remover itens de uma lista durante o for-each
>
> O programa para com `ConcurrentModificationException`. O jeito certo é `removeIf`, no módulo de coleções.
