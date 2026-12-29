> [!definicao]
>
> **Escopo** é a região do programa em que uma variável **existe**. Ela nasce onde é declarada e morre na **chave** que fecha aquele bloco.

> [!analogia] A lousa de cada sala
>
> Na sala 3, a professora escreve na lousa: “prova na sexta”. Na sala 4, ninguém vê. Lá há **outra lousa**, talvez com outra data. Quando a aula acaba, a lousa é **apagada**. Quer que a sala 4 saiba? Alguém precisa **levar o recado**. Cada método é uma sala.

```animacao
lousa-de-cada-sala-java
```

## Salas diferentes

```java Salas.java
void main() {
    int total = 21;
    mostrar();
}

void mostrar() {
    IO.println(total);
}
```

Rodando com `java Salas.java`:

```text saída
Salas.java:7: error: cannot find symbol
    IO.println(total);
               ^
  symbol:   variable total
  location: class Salas
1 error
error: compilation failed
```

`total` existe na sala do `main`. Na do `mostrar`, ninguém ouviu falar. O conserto é **levar o recado**, como parâmetro:

```java Recado.java
void main() {
    int total = 21;
    mostrar(total);
}

void mostrar(int valor) {
    IO.println(valor);
}
```

Rodando com `java Recado.java`:

```text saída
21
```

Do outro lado, ele pode ter **outro nome**. O que viajou foi o valor.

## Blocos dentro do método

Cada par de chaves é uma sala menor:

```java Blocos.java
void main() {
    int pessoas = 3;

    if (pessoas > 2) {
        String aviso = "Mesa grande";
        IO.println(aviso + " para " + pessoas);
    }

    for (int i = 0; i < 2; i++) {
        IO.print(i + " ");
    }
    IO.println();
}
```

Rodando com `java Blocos.java`:

```text saída
Mesa grande para 3
0 1 
```

Quem está **dentro** enxerga o que está fora: o `if` usou `pessoas`. Quem está **fora** não enxerga o que nasceu dentro: depois da chave, nem `aviso` nem `i` existem mais.

## Quando precisa sobreviver

Declare **antes** do bloco:

```java
String aviso;
if (pessoas > 2) {
    aviso = "Mesa grande";
} else {
    aviso = "Mesa pequena";
}
IO.println(aviso);
```

O Java confere se todos os caminhos deram um valor. Se você esquecer o `else`, ele reclama: “might not have been initialized”.

## O engano do acumulador

| Onde nasce `soma` | O que acontece |
| --- | --- |
| Dentro do laço | Volta a zero a cada volta |
| **Fora**, antes do laço | Acumula |

## Perto de onde usa

Criar dez variáveis no topo do método, “para organizar”, obriga quem lê a lembrar de todas. Crie na hora em que tiver um valor de verdade para guardar. O alcance fica menor, e com ele a chance de confusão.

**O menor escopo que resolve**

```fluxo
Só nesta volta? Dentro do laço
Só neste caso? Dentro do if
No método todo? No método
Em vários métodos? Parâmetro, ou atributo de uma classe
```

O último caso, o **atributo**, é o próximo módulo: valores que pertencem a um objeto e que os métodos dele dividem.

- [ ] Sei em qual chave cada variável minha morre
- [ ] Levo valores por parâmetro e retorno
- [ ] Crio variáveis perto do uso

> [!nao] Pôr tudo no lugar mais alto para “resolver”
>
> O erro some, e em troca qualquer canto do programa pode mexer naquele valor. Descobrir quem mexeu vira trabalho de detetive.

> [!atencao] Dois com o mesmo nome
>
> O Java não deixa criar um `total` dentro do `if` se já há um no método. Mas deixa um **parâmetro** com o mesmo nome de um atributo da classe, e aí vale o mais próximo.
