> [!definicao]
>
> **Converter** é passar um valor de um tipo para outro. Quando há risco de perder algo, o Java exige que você **escreva** o tipo desejado entre parênteses. Isso se chama **cast**.

> [!analogia] Do copo para a jarra
>
> Você passa o suco do **copo para a jarra**. Cabe tudo, sobra espaço, ninguém se preocupa. Agora o contrário: a **jarra cheia no copo**. Vai derramar. Dá para fazer, mas antes a mãe pergunta: “**tem certeza?**”. O cast é você respondendo: “tenho, pode derramar”.

```animacao
copo-e-jarra-java
```

## Do pequeno para o grande: automático

```java Automatico.java
void main() {
    int reais = 7;
    double preco = reais;
    IO.println(preco);
}
```

Rodando com `java Automatico.java`:

```text saída
7.0
```

Todo inteiro cabe em um `double`. Nada se perdeu, só ganhou um `.0`.

## Do grande para o pequeno: peça

```java Pedindo.java
void main() {
    double preco = 7.9;
    int cortado = (int) preco;
    long arredondado = Math.round(preco);

    IO.println(cortado);
    IO.println(arredondado);
}
```

Rodando com `java Pedindo.java`:

```text saída
7
8
```

`(int) preco` **corta**, mesmo sendo 7,9. Para arredondar, use `Math.round`. Sem o `(int)`, o programa nem compila: “possible lossy conversion”, ou “conversão com possível perda”.

## O caso da média

```java Media.java
void main() {
    int soma = 15;
    int provas = 2;

    IO.println(soma / provas);
    IO.println((double) soma / provas);
    IO.println((double) (soma / provas));
}
```

Rodando com `java Media.java`:

```text saída
7
7.5
7.0
```

- A primeira é divisão inteira: 7
- A segunda converte **antes** de dividir: 7,5. É a certa
- A terceira divide primeiro, perde o meio ponto e só depois converte: 7,0. Tarde demais

## Texto e número

O que a pessoa digita chega como **texto**, mesmo que pareça número:

```java Texto.java
void main() {
    String digitado = "12";
    int mesa = Integer.parseInt(digitado);
    double valor = Double.parseDouble("7.50");

    IO.println(digitado + 1);
    IO.println(mesa + 1);
    IO.println(valor);
    IO.println("Mesa " + String.valueOf(mesa));
}
```

Rodando com `java Texto.java`:

```text saída
121
13
7.5
Mesa 12
```

`digitado + 1` emendou e deu 121. `mesa + 1` somou e deu 13.

| De | Para | Use |
| --- | --- | --- |
| Texto | `int` | `Integer.parseInt(texto)` |
| Texto | `double` | `Double.parseDouble(texto)`, com **ponto** |
| Número | Texto | `String.valueOf(n)`, ou só `"" + n` |

## E se não for número?

```java Ruim.java
void main() {
    int mesa = Integer.parseInt("doze");
}
```

Rodando com `java Ruim.java`:

```text saída
Exception in thread "main" java.lang.NumberFormatException: For input string: "doze"
```

Um espaço também derruba: `" 12"` não serve. Limpe antes com `texto.strip()`. Tratar esse erro com educação é assunto do módulo de exceções.

## Sua vez

Transforme 4,35 em centavos inteiros. `(int) (4.35 * 100)` dá quanto? Teste no JShell. Deveria ser 435, e aparece **434**. Você acaba de descobrir por que dinheiro pede [BigDecimal](/conceitos/bigdecimal-em-java).

- [ ] Sei quando o Java converte sozinho
- [ ] Converto **antes** de dividir
- [ ] Sei transformar texto em número

> [!nao] Usar cast para calar o compilador
>
> O aviso de perda está certo. Pergunte se faz sentido perder. Quase sempre, o tipo da variável é que estava errado.

> [!atencao] Cast de número grande demais não corta: embaralha
>
> `(int) 3_000_000_000L` dá um número **negativo**. Prefira `Math.toIntExact`, que reclama quando não cabe.
