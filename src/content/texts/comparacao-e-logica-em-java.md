> [!definicao]
>
> Uma **comparação** é uma pergunta cuja resposta é `true` ou `false`. Os operadores **lógicos** juntam perguntas: `&&` é **E**, `||` é **OU**, `!` é **NÃO**.

> [!analogia] A regra do recreio
>
> A professora avisa: “Vai ao pátio quem **terminou a lição E não está gripado**”. Terminou, mas está gripado? Fica. Não está gripado, mas não terminou? Fica também. Precisa das **duas**. Já na cantina: “pode pagar com **dinheiro OU cartão**”. Uma das duas basta. E se alguém nem terminou a lição, a professora nem pergunta da gripe: a resposta **já é não**.

```animacao
regra-do-recreio-java
```

## Perguntar

```java Perguntas.java
void main() {
    int idade = 12;
    IO.println(idade == 12);
    IO.println(idade != 12);
    IO.println(idade > 10);
    IO.println(idade <= 11);
}
```

Rodando com `java Perguntas.java`:

```text saída
true
false
true
false
```

| Sinal | Pergunta |
| --- | --- |
| `==` | É igual? |
| `!=` | É diferente? |
| `>` e `<` | É maior? É menor? |
| `>=` e `<=` | É maior **ou igual**? Menor **ou igual**? |

**Dois** sinais de igual perguntam. **Um** só guarda. É o engano mais comum da história da programação.

## Juntar perguntas

```java Recreio.java
void main() {
    boolean terminouLicao = true;
    boolean estaGripado = false;
    boolean temDinheiro = false;
    boolean temCartao = true;

    IO.println("Pátio?   " + (terminouLicao && !estaGripado));
    IO.println("Cantina? " + (temDinheiro || temCartao));
}
```

Rodando com `java Recreio.java`:

```text saída
Pátio?   true
Cantina? true
```

Leia `terminouLicao && !estaGripado` como “terminou a lição **e não** está gripado”.

| A | B | `A && B` | `A \|\| B` |
| --- | --- | --- | --- |
| sim | sim | **sim** | **sim** |
| sim | não | não | **sim** |
| não | sim | não | **sim** |
| não | não | não | não |

## Entre dois números

Na matemática, você escreve 10 < idade < 15. Em Java, são **duas** perguntas:

```java Faixa.java
void main() {
    int idade = 12;
    boolean podeJogar = idade >= 10 && idade <= 15;
    IO.println(podeJogar);
}
```

Rodando com `java Faixa.java`:

```text saída
true
```

## A preguiça que ajuda

Se a primeira parte de um E já é falsa, o Java **nem olha** a segunda. O nome disso é **curto-circuito**, e ele evita tombos:

```java Preguica.java
void main() {
    String cliente = null;
    boolean ehVip = cliente != null && cliente.startsWith("VIP");
    IO.println(ehVip);
}
```

Rodando com `java Preguica.java`:

```text saída
false
```

`cliente` é null, então `cliente.startsWith` derrubaria o programa. Como a primeira pergunta deu falso, a segunda não foi feita. **A ordem importa**: a conferência vem antes.

## Guardar a resposta com nome

Compare as duas:

```java
if (idade >= 60 || (temCarteirinha && !vencida)) { }

boolean pagaMeia = idade >= 60 || (temCarteirinha && !vencida);
if (pagaMeia) { }
```

A segunda se lê como uma frase. Quando a pergunta ficar comprida, dê um nome a ela.

- [ ] Não confundo `=` com `==`
- [ ] Sei a diferença entre E e OU com um exemplo meu
- [ ] Confiro null **antes**, do lado esquerdo do `&&`

> [!nao] Comparar texto com ==
>
> Para `String`, use `equals`. O [motivo](/conceitos/comparar-textos-em-java) tem artigo próprio.

> [!atencao] O contrário de E não é E
>
> “Não (terminou e está bem)” quer dizer “não terminou **ou** não está bem”. Ao negar, o E vira OU, e o OU vira E. É aqui que muita condição nasce torta.
