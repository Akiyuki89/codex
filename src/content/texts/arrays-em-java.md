> [!definicao]
>
> Um **array** é uma fila de lugares, todos do **mesmo tipo**, guardada sob um único nome. Você acessa cada lugar pelo **número da posição**, a partir de zero.

> [!analogia] A cartela de ovos
>
> Uma cartela tem **doze buracos**. Cada um guarda **um** ovo, e só ovo. Dá para olhar o terceiro, trocar o quinto, deixar um vazio. O que não dá é **esticar** a cartela para caber o décimo terceiro: é preciso pegar uma maior e passar os ovos. Um array é essa cartela.

```animacao
cartela-de-ovos-java
```

## Criar e usar

```java Semana.java
void main() {
    int[] vendas = {12, 8, 15, 9, 20};

    IO.println("Segunda: " + vendas[0]);
    IO.println("Sexta:   " + vendas[4]);
    IO.println("Dias:    " + vendas.length);

    vendas[1] = 10;
    IO.println("Terça:   " + vendas[1]);
}
```

Rodando com `java Semana.java`:

```text saída
Segunda: 12
Sexta:   20
Dias:    5
Terça:   10
```

| Pedaço | Quer dizer |
| --- | --- |
| `int[]` | “Fila de inteiros” |
| `{12, 8, ...}` | Os valores iniciais |
| `vendas[0]` | O **primeiro** |
| `vendas.length` | Quantos lugares há |

Repare: `length` aqui vai **sem** parênteses. No texto, `"abc".length()` tem. É uma inconsistência antiga da linguagem, e todo mundo tropeça.

## A última posição

São 5 lugares, numerados de **0 a 4**. A última é sempre `length - 1`:

```java Ultima.java
void main() {
    int[] vendas = {12, 8, 15, 9, 20};
    IO.println(vendas[vendas.length - 1]);
    IO.println(vendas[5]);
}
```

Rodando com `java Ultima.java`:

```text saída
20
Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5
	at Ultima.main(Ultima.java:4)
```

“Posição 5 fora dos limites para tamanho 5.” Leia de novo e grave: com tamanho 5, a posição 5 **não existe**.

## Criar vazio, preencher depois

```java Vazio.java
void main() {
    int[] pontos = new int[3];
    boolean[] ocupado = new boolean[2];
    String[] nomes = new String[2];

    IO.println(pontos[0]);
    IO.println(ocupado[0]);
    IO.println(nomes[0]);
}
```

Rodando com `java Vazio.java`:

```text saída
0
false
null
```

`new int[3]` quer dizer “uma fila nova, com 3 lugares”. Números começam em zero, `boolean` em `false`, e objetos, como `String`, em **null**. Usar `nomes[0].length()` agora daria [NullPointerException](/conceitos/null-em-java).

## Mostrar na tela

```java Mostrar.java
void main() {
    int[] vendas = {12, 8, 15};
    IO.println(Arrays.toString(vendas));
}
```

Rodando com `java Mostrar.java`:

```text saída
[12, 8, 15]
```

Sem o `Arrays.toString`, apareceria algo como `[I@6d06d69c`: o tipo e um código interno, em vez dos valores.

## Não cresce

Precisa de mais um lugar? Só criando outro, maior, e copiando:

```java Crescer.java
void main() {
    int[] vendas = {12, 8, 15};
    vendas = Arrays.copyOf(vendas, 4);
    vendas[3] = 9;
    IO.println(Arrays.toString(vendas));
}
```

Rodando com `java Crescer.java`:

```text saída
[12, 8, 15, 9]
```

Se isso acontece toda hora, a peça certa é outra: `ArrayList`, a lista que cresce sozinha, no módulo de coleções.

**Array ou lista?**

```fluxo
Quantidade fixa: dias da semana, casas do tabuleiro? Array
Vai crescer ou encolher? Lista
```

- [ ] Sei que a primeira posição é zero e a última é `length - 1`
- [ ] Uso `Arrays.toString` para mostrar
- [ ] Sei quando preferir uma lista

> [!nao] Usar vários arrays em paralelo
>
> `nomes[3]`, `precos[3]` e `estoque[3]` para o mesmo produto funcionam até alguém ordenar só um deles. Quando os dados andam juntos, crie uma **classe**, no próximo módulo grande.

> [!atencao] Dois nomes, um array
>
> `int[] copia = vendas;` não copia nada: os dois apontam para a mesma fila. Para copiar de verdade, use `vendas.clone()`.
