> [!definicao]
>
> **`static`** marca o que pertence à **classe**, e não a cada objeto. Existe **uma vez só** e pode ser usado sem criar nada com `new`.

> [!analogia] O relógio da parede da sala
>
> Cada aluno tem o **seu** lápis: trinta alunos, trinta lápis. Mas o relógio da parede é **da sala**. Existe um, e todos olham o mesmo. Se alguém adianta dez minutos, adianta para **todo mundo**. E ele está lá mesmo de noite, com a sala vazia.

```animacao
relogio-da-parede-java
```

## Um por objeto, um para todos

```java Senhas.java
class Senha {
    static int ultima = 0;
    int numero;

    Senha() {
        ultima++;
        numero = ultima;
    }
}

void main() {
    Senha bia = new Senha();
    Senha rui = new Senha();
    Senha ana = new Senha();

    IO.println("Bia " + bia.numero + ", Rui " + rui.numero + ", Ana " + ana.numero);
    IO.println("Última entregue: " + Senha.ultima);
}
```

Rodando com `java Senhas.java`:

```text saída
Bia 1, Rui 2, Ana 3
Última entregue: 3
```

`numero` é o lápis: cada senha tem o seu. `ultima` é o relógio. Repare que se escreve `Senha.ultima`, com o nome da **classe**.

## Método static

`Math.max(3, 9)` e `Integer.parseInt("7")` são static. Ninguém escreve `new Math()`. Faz sentido: a conta só depende do que você entrega, e não de um “objeto matemática”.

```java Conta.java
class Conversor {
    static double paraFahrenheit(double celsius) {
        return celsius * 9 / 5 + 32;
    }
}

void main() {
    IO.println(Conversor.paraFahrenheit(30));
}
```

Rodando com `java Conta.java`:

```text saída
86.0
```

## O erro que todos encontram

```java Classico.java
public class Classico {
    int preco = 7;

    public static void main(String[] args) {
        System.out.println(preco);
    }
}
```

Rodando com `java Classico.java`:

```text saída
Classico.java:5: error: non-static variable preco cannot be referenced from a static context
        System.out.println(preco);
                           ^
1 error
error: compilation failed
```

O `main` clássico é static: roda **sem objeto**. Já `preco` é de cada objeto. Qual objeto? Nenhum foi criado! Por isso, “não pode ser usado de um contexto static”.

O conserto certo é **criar um**:

```java
var loja = new Classico();
System.out.println(loja.preco);
```

Pôr `static` em tudo até o erro sumir também funciona, e é assim que um programa perde os objetos. Resista.

No `main` curto do Java 25, esse problema não aparece: ele roda dentro de um objeto que o Java cria para você.

| Use static | Não use |
| --- | --- |
| Constantes: `static final int VAGAS = 40;` | Dados que mudam |
| Contas que só dependem da entrada | Ações que usam atributos |
| Métodos de criação: `List.of(...)` | “Para não precisar do new” |

## Por que evitar o static que muda

Um valor único, que qualquer parte do programa altera, é uma variável **global**. Um teste muda, e o outro, que vem depois, falha. Em um site, dois clientes ao mesmo tempo mexem no mesmo número. O contador de senhas acima, em um sistema real, ficaria no banco de dados.

- [ ] Sei dizer se um dado é o lápis ou o relógio
- [ ] Uso `static final` para constantes
- [ ] Diante do erro de contexto, penso em `new` antes de `static`

> [!nao] Classe Utils com cem métodos static
>
> Vira a gaveta da bagunça. Se `formatarPreco` só fala de preço, que more na classe `Preco`.

> [!atencao] Chamar pelo objeto
>
> `bia.ultima` até compila, e engana: parece que é da Bia. Use sempre o nome da classe.
