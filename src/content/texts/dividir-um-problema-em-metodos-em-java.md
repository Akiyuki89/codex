> [!definicao]
>
> **Dividir um problema** é trocar um bloco grande por vários métodos pequenos, cada um com um nome que diz o que faz. O programa passa a ser lido como um resumo.

> [!analogia] Arrumar o quarto
>
> “**Arruma esse quarto!**” Você olha a bagunça e trava: por onde começar? A avó ajuda: “primeiro a **roupa**, depois os **livros**, depois a **cama**”. Agora são três tarefas pequenas, e cada uma você sabe fazer. A bagunça é a mesma. O que mudou é que ela ganhou **nomes**.

```animacao
arrumar-o-quarto-java
```

## Antes

Este programa funciona. Tente entendê-lo em dez segundos:

```java Antes.java
void main() {
    int[] n = {8, 5, 9, 4};
    int s = 0;
    for (int x : n) s += x;
    double m = (double) s / n.length;
    String r;
    if (m >= 7) r = "Aprovada";
    else if (m >= 5) r = "Recuperação";
    else r = "Reprovada";
    IO.println("Bia: " + m + " - " + r);
}
```

Rodando com `java Antes.java`:

```text saída
Bia: 6.5 - Recuperação
```

## A história em frases

Diga em voz alta o que ele faz: “pego as **notas**, calculo a **média**, descubro a **situação** e **mostro**”. Quatro partes. Escreva o `main` como se os métodos **já existissem**:

```java
void main() {
    int[] notas = {8, 5, 9, 4};
    double media = media(notas);
    String situacao = situacao(media);
    mostrar("Bia", media, situacao);
}
```

Não compila ainda, e não importa. Você acabou de **projetar**.

## Depois

```java Depois.java
void main() {
    int[] notas = {8, 5, 9, 4};
    double media = media(notas);
    String situacao = situacao(media);
    mostrar("Bia", media, situacao);
}

double media(int[] notas) {
    int soma = 0;
    for (int nota : notas) soma += nota;
    return (double) soma / notas.length;
}

String situacao(double media) {
    if (media >= 7) return "Aprovada";
    if (media >= 5) return "Recuperação";
    return "Reprovada";
}

void mostrar(String aluno, double media, String situacao) {
    IO.println(aluno + ": " + media + " - " + situacao);
}
```

Rodando com `java Depois.java`:

```text saída
Bia: 6.5 - Recuperação
```

Mesmo resultado, mais linhas. O que se ganhou:

| Pergunta | Antes | Depois |
| --- | --- | --- |
| Onde muda a nota de corte? | Procure | `situacao` |
| Dá para usar a média em outro lugar? | Copie e cole | `media(outras)` |
| Dá para testar só a situação? | Não | `situacao(6.9)` |

## Quem pergunta, quem calcula, quem mostra

A divisão que mais ajuda é por **papel**:

**Três papéis**

```fluxo
Ler: conversa com o teclado
Calcular: só recebe e devolve
Mostrar: escreve na tela
```

O do meio não sabe que existe tela. Por isso, serve também em um site, um aplicativo ou um teste. Guarde essa ideia: ela é a semente da **arquitetura limpa**, que fecha esta trilha.

## Sinais de que está na hora

- Você escreveu um **comentário** para explicar um trecho. O texto do comentário é o nome do método
- O mesmo trecho aparece **duas** vezes
- Precisa **rolar** a tela para ver o fim do método
- Ao descrever, você diz “**e**”: “calcula **e** grava **e** avisa”

A IDE faz sozinha: selecione as linhas e procure **Extract Method**, ou “extrair método”.

- [ ] Meu `main` parece um resumo
- [ ] Os métodos que calculam não mostram nada
- [ ] Rodei o programa depois de cada mudança

> [!nao] Reescrever tudo de uma vez
>
> Extraia **um** método, rode, confira. Outro, rode, confira. Se algo quebrar, foi a última mudança.

> [!atencao] Também dá para exagerar
>
> `somarUm(int n)` que devolve `n + 1` só faz o leitor viajar à toa. O método vale quando o **nome** diz mais do que o corpo.
