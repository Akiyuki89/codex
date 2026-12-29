> [!definicao]
>
> **Sobrecarga** é ter vários métodos com o **mesmo nome** e parâmetros diferentes. Ao chamar, o Java olha **o que você entregou** e escolhe o certo.

> [!analogia] O verbo abrir
>
> Você diz “**abre** a porta”, “**abre** a lata”, “**abre** o livro”. É o mesmo verbo, e ninguém confunde. Ninguém pega o abridor de latas para abrir o livro. O que vem **depois** do verbo diz como fazer. O Java faz igual: ouve o nome, olha o que veio junto e sabe qual gesto usar.

```animacao
o-verbo-abrir-java
```

## Você já usou

`IO.println(10)`, `IO.println("oi")`, `IO.println(true)`. O nome é um só, e aceita coisas bem diferentes. O mesmo vale para `substring(3)` e `substring(0, 3)`.

## Fazer a sua

```java Preco.java
void main() {
    IO.println(preco("Coxinha"));
    IO.println(preco("Coxinha", 3));
    IO.println(preco("Coxinha", 3, 2));
}

int preco(String item) {
    return preco(item, 1);
}

int preco(String item, int quantidade) {
    return preco(item, quantidade, 0);
}

int preco(String item, int quantidade, int desconto) {
    int cada = item.equals("Coxinha") ? 7 : 5;
    return cada * quantidade - desconto;
}
```

Rodando com `java Preco.java`:

```text saída
7
21
19
```

Olhe o truque: só o **último** faz a conta. Os outros completam o que falta e **repassam**. É assim que Java oferece “valores padrão”: sem dizer nada, a quantidade é 1 e o desconto é 0.

Se a conta mudar, muda em um lugar só.

## O que diferencia um do outro

| Diferença | Vale? |
| --- | --- |
| Quantidade de parâmetros | Sim |
| Tipo dos parâmetros | Sim |
| Ordem dos tipos | Sim, mas confunde |
| Nome dos parâmetros | **Não** |
| Só o tipo devolvido | **Não** |

O último não compila:

```java Repetido.java
void main() { }

int sorteio() { return 4; }

String sorteio() { return "quatro"; }
```

Rodando com `java Repetido.java`:

```text saída
Repetido.java:5: error: method sorteio() is already defined in class Repetido
String sorteio() { return "quatro"; }
       ^
1 error
error: compilation failed
```

Ao ver `sorteio();`, o Java não teria como saber qual dos dois você quer.

## Quando nada bate exatamente

Se não há um método para o tipo entregue, o Java tenta converter **sem perda**, como `int` em `double`:

```java Aproxima.java
void main() {
    mostrar(7);
    mostrar('A');
}

void mostrar(double valor) { IO.println("double: " + valor); }

void mostrar(int valor) { IO.println("int: " + valor); }
```

Rodando com `java Aproxima.java`:

```text saída
int: 7
int: 65
```

A letra `'A'` caiu no `int`: letras são números por dentro, e 65 é o número do A. Surpresas assim são um bom motivo para não exagerar.

**Vale sobrecarregar?**

```fluxo
É a mesma ação com mais ou menos detalhes? Sim
São ações diferentes? Dê nomes diferentes
```

- [ ] Só um dos métodos faz o trabalho; os outros repassam
- [ ] Todos fazem a mesma coisa, em essência
- [ ] Sei que mudar só o retorno não vale

> [!nao] Mesmo nome para coisas diferentes
>
> `processar(Pedido)` que grava e `processar(Cliente)` que manda e-mail enganam quem lê. Chame de `gravar` e `avisar`.

> [!atencao] Sobrecarga e sobrescrita
>
> Palavras parecidas, ideias distintas. **Sobrecarga** é ter vários com o mesmo nome. **Sobrescrita**, ou *override*, é uma classe filha trocar o comportamento da mãe, e vem no próximo módulo.
