> [!definicao]
>
> O **tipo** diz que espécie de valor uma variável aceita. Os **primitivos** são os oito tipos mais simples, que já vêm prontos dentro da linguagem.

> [!analogia] As vagas da garagem
>
> Na garagem há vaga de **moto**, de **carro** e de **caminhão**. A moto até cabe na vaga do caminhão, mas sobra um espaço enorme. O caminhão na vaga da moto, nem pensar. Por isso, ao construir, alguém **decide o tamanho** de cada vaga. Dizer o tipo é isso: reservar a vaga certa antes de o valor chegar.

```animacao
vagas-da-garagem-java
```

## Os que você vai usar

```java Lanche.java
void main() {
    int quantidade = 3;
    double pesoEmKg = 0.12;
    boolean temPimenta = false;
    char tamanho = 'G';
    long visitasNoSite = 8_000_000_000L;

    IO.println(quantidade);
    IO.println(pesoEmKg);
    IO.println(temPimenta);
    IO.println(tamanho);
    IO.println(visitasNoSite);
}
```

Rodando com `java Lanche.java`:

```text saída
3
0.12
false
G
8000000000
```

| Tipo | Guarda | Detalhe que pega todo mundo |
| --- | --- | --- |
| `int` | Inteiro até uns 2 bilhões | O padrão para contar |
| `long` | Inteiro gigantesco | O valor termina com `L` |
| `double` | Número quebrado | Usa **ponto**, e não vírgula |
| `boolean` | `true` ou `false` | Verdadeiro ou falso, sem aspas |
| `char` | **Uma** letra | Aspas simples: `'G'` |

O `_` no meio do número é só para enxergar melhor. O Java ignora.

## Os outros três

`byte` guarda de -128 a 127. `short` vai até 32.767. `float` é um `double` com menos precisão. Servem para economizar memória quando há **milhões** de valores. No começo, esqueça que existem.

## O tamanho de cada vaga

O Java sabe dizer o limite:

```java Limites.java
void main() {
    IO.println("int:  " + Integer.MAX_VALUE);
    IO.println("long: " + Long.MAX_VALUE);
    IO.println("byte: " + Byte.MAX_VALUE);
}
```

Rodando com `java Limites.java`:

```text saída
int:  2147483647
long: 9223372036854775807
byte: 127
```

`int` passa de dois bilhões. Dá para contar coxinhas à vontade. Não dá para contar todas as pessoas do mundo, que já são mais de oito.

## Texto não está na lista

Texto é `String`, com S maiúsculo e aspas **duplas**:

```java
String cliente = "Bia";
```

Ele **não** é primitivo. É um objeto, e por isso tem superpoderes, como `cliente.toUpperCase()`. Há uma parte inteira do módulo só para ele.

## O computador não faz conta com vírgula direito

```java Quebrados.java
void main() {
    IO.println(0.1 + 0.2);
}
```

Rodando com `java Quebrados.java`:

```text saída
0.30000000000000004
```

Não é defeito. O `double` guarda números em base 2, e 0,1 não cabe **exato**, assim como 1/3 não cabe em 0,333. Para peso e distância, tudo bem. Para **dinheiro**, não: use [BigDecimal](/conceitos/bigdecimal-em-java).

## Como escolher

**Três perguntas**

```fluxo
É sim ou não? boolean
Tem parte quebrada? double, se não for dinheiro
É de contar? int, ou long se for enorme
```

- [ ] Sei escolher entre `int`, `double` e `boolean`
- [ ] Escrevo números quebrados com ponto
- [ ] Sei que texto é `String`

> [!nao] Guardar telefone e CPF em número
>
> CPF pode começar com zero, e o zero sumiria. Se você não vai fazer **conta** com aquilo, é texto.

> [!atencao] Aspas simples ou duplas
>
> `'G'` é um `char`, uma letra. `"G"` é um texto que, por acaso, tem uma letra. O Java não aceita trocar um pelo outro.
