> [!definicao]
>
> Um **array de duas dimensões** é um array em que cada item é **outro array**. Na prática, uma tabela: você informa a **linha** e a **coluna**.

> [!analogia] As poltronas do cinema
>
> No bilhete está escrito **fileira 2, poltrona 5**. Com um número só, você não acharia o lugar. O cinema é uma pilha de fileiras, e cada fileira é uma fila de poltronas. Primeiro você acha a **fileira**, depois anda até a **poltrona**. E, em cinemas antigos, as fileiras do fundo têm mais lugares que as da frente.

```animacao
poltronas-do-cinema-java
```

## Criar uma tabela

Vendas de três salgados, em quatro dias:

```java Vendas.java
void main() {
    int[][] vendas = {
        {12, 8, 15, 9},
        {5, 7, 6, 10},
        {20, 18, 22, 25}
    };

    IO.println(vendas[0][2]);
    IO.println(vendas[2][3]);
    IO.println("Linhas:  " + vendas.length);
    IO.println("Colunas: " + vendas[0].length);
}
```

Rodando com `java Vendas.java`:

```text saída
15
25
Linhas:  3
Colunas: 4
```

| Escrito | Lugar |
| --- | --- |
| `vendas[0][2]` | Primeira linha, terceira coluna |
| `vendas[2][3]` | Terceira linha, quarta coluna |
| `vendas[1]` | A **linha inteira**, que é um array comum |

Dois pares de colchetes no tipo, `int[][]`: “fila de filas de inteiros”.

## Percorrer tudo

```java Totais.java
void main() {
    String[] nomes = {"Coxinha", "Pastel", "Bolo"};
    int[][] vendas = {{12, 8, 15, 9}, {5, 7, 6, 10}, {20, 18, 22, 25}};

    for (int linha = 0; linha < vendas.length; linha++) {
        int total = 0;
        for (int quantidade : vendas[linha]) {
            total += quantidade;
        }
        IO.println(nomes[linha] + ": " + total);
    }
}
```

Rodando com `java Totais.java`:

```text saída
Coxinha: 44
Pastel: 28
Bolo: 85
```

O laço de fora escolhe a **linha**. O de dentro anda pelas **colunas**. E `total` é criado entre os dois, para recomeçar do zero a cada salgado.

## Somar uma coluna

Aqui a coluna fica parada, e a linha anda:

```java Coluna.java
void main() {
    int[][] vendas = {{12, 8, 15, 9}, {5, 7, 6, 10}, {20, 18, 22, 25}};
    int primeiroDia = 0;
    for (int[] salgado : vendas) {
        primeiroDia += salgado[0];
    }
    IO.println("No primeiro dia: " + primeiroDia);
}
```

Rodando com `java Coluna.java`:

```text saída
No primeiro dia: 37
```

## Vazia, e com linhas diferentes

```java Formas.java
void main() {
    char[][] tabuleiro = new char[3][3];
    for (char[] linha : tabuleiro) {
        Arrays.fill(linha, '.');
    }
    tabuleiro[1][1] = 'X';
    IO.println(Arrays.deepToString(tabuleiro));

    int[][] escada = {{1}, {1, 2}, {1, 2, 3}};
    IO.println(escada[0].length + " e " + escada[2].length);
}
```

Rodando com `java Formas.java`:

```text saída
[[., ., .], [., X, .], [., ., .]]
1 e 3
```

- `new char[3][3]` cria três linhas de três
- `Arrays.fill` preenche uma linha inteira
- `deepToString` mostra a tabela toda. O `toString` simples mostraria só códigos

Como cada linha é um array separado, elas podem ter tamanhos **diferentes**. Por isso, no laço de dentro, use o tamanho **daquela** linha, e nunca um número fixo.

## Três dimensões?

`int[][][]` existe: semanas, dias, horas. Além de duas, porém, fica difícil imaginar e ler. Quase sempre, uma classe com nomes claros resolve melhor.

- [ ] Sei que a linha vem primeiro
- [ ] Uso `linha.length` no laço de dentro
- [ ] Mostro com `deepToString`

> [!nao] Trocar linha por coluna
>
> `vendas[3][2]` em uma tabela de 3 linhas derruba o programa: a linha 3 não existe. Se a tabela for quadrada, é pior: o erro passa **sem aviso**, com o valor errado.

> [!atencao] clone copia só a casca
>
> `vendas.clone()` cria uma fila nova com as **mesmas** linhas dentro. Mexer em uma célula altera as duas. Copie linha por linha.
