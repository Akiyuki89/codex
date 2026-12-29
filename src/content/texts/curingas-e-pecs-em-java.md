> [!definicao]
>
> O **curinga** `?` quer dizer “**algum tipo**, que não sei qual”. `List<? extends Produto>` é uma lista de algum tipo de produto. `List<? super Produto>` é uma lista onde cabe um produto.

> [!analogia] A cesta de laranjas e a lixeira de orgânicos
>
> Alguém traz uma cesta “de **alguma fruta**”. Você pode **tirar** e comer: é fruta, com certeza. Mas não pode **pôr** uma banana: vai que a cesta era só de laranjas. Já na **lixeira de orgânicos** você pode **pôr** a casca de banana sem medo. Só que, ao **tirar** algo dali, não dá para dizer o que virá.

```animacao
cesta-e-lixeira-java
```

## A surpresa

Bebida é um produto. Lista de bebidas é uma lista de produtos? **Não**:

```java Surpresa.java
class Produto { }
class Bebida extends Produto { }

void main() {
    List<Bebida> bebidas = new ArrayList<>();
    List<Produto> produtos = bebidas;
}
```

Rodando com `java Surpresa.java`:

```text saída
Surpresa.java:6: error: incompatible types: List<Surpresa.Bebida> cannot be converted to List<Surpresa.Produto>
    List<Produto> produtos = bebidas;
                             ^
1 error
error: compilation failed
```

Parece teimosia. Mas, se deixasse, a linha seguinte poderia ser `produtos.add(new Produto())`. E haveria uma coxinha na lista de **bebidas**.

## extends: só tirar

```java Tirar.java
double somar(List<? extends Number> numeros) {
    double total = 0;
    for (Number n : numeros) total += n.doubleValue();
    return total;
}

void main() {
    IO.println(somar(List.of(1, 2, 3)));
    IO.println(somar(List.of(1.5, 2.5)));
}
```

Rodando com `java Tirar.java`:

```text saída
6.0
4.0
```

`? extends Number`: “alguma lista de números”. Serve para `Integer` e para `Double`. Lá dentro, sei que o que sai **é** um número. Pôr, não posso.

## super: só pôr

```java Por.java
void encher(List<? super Integer> destino) {
    for (int i = 1; i <= 3; i++) destino.add(i);
}

void main() {
    List<Integer> inteiros = new ArrayList<>();
    List<Number> numeros = new ArrayList<>(List.of(0.5));
    encher(inteiros);
    encher(numeros);
    IO.println(inteiros + " " + numeros);
}
```

Rodando com `java Por.java`:

```text saída
[1, 2, 3] [0.5, 1, 2, 3]
```

`? super Integer`: “uma lista onde **cabe** um inteiro”. Cabe na de inteiros, na de números e na de objetos.

## A regra para decorar

**PECS**: *Producer Extends, Consumer Super*.

| A lista… | É | Use |
| --- | --- | --- |
| Me **dá** valores | Produtora | `? extends T` |
| **Recebe** valores | Consumidora | `? super T` |
| Faz os dois | — | `T`, sem curinga |

O método que copia mostra os dois juntos: `copiar(List<? extends T> origem, List<? super T> destino)`.

## Preciso disso agora?

Para **escrever** o dia a dia, raramente. Para **ler**, sim: a documentação do Java está cheia. Quando encontrar `Predicate<? super T>`, leia “um predicado que aceite T” e siga em frente.

- [ ] Sei por que `List<Bebida>` não vira `List<Produto>`
- [ ] Pergunto: ela me dá ou recebe?
- [ ] Meus métodos não **devolvem** curinga

> [!nao] Curinga no retorno
>
> `List<? extends Produto> listar()` empurra o problema: quem recebe não consegue pôr nada. Devolva `List<Produto>`.

> [!atencao] List<?> não é List<Object>
>
> A primeira é “de algo que não sei”, e nada entra nela. A segunda é “de qualquer coisa”, e tudo entra.
