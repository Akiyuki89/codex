> [!definicao]
>
> O **switch** pega um valor e procura, entre vários **casos**, qual combina. Na forma clássica, você marca o fim de cada caso com `break`.

> [!analogia] O escorregador de andares
>
> Imagine um prédio em que cada andar tem um buraco no chão, com um **escorregador** para o andar de baixo. Você entra no terceiro. Se houver uma **trava** no buraco, para ali. Se esqueceram a trava, desce ao segundo, ao primeiro, até o térreo. O `break` é a trava. Muita gente já esqueceu.

```animacao
escorregador-de-andares-java
```

## A forma

```java Dia.java
void main() {
    int dia = 3;

    switch (dia) {
        case 1:
            IO.println("Segunda: pastel");
            break;
        case 2:
            IO.println("Terça: coxinha");
            break;
        case 3:
            IO.println("Quarta: bolo");
            break;
        default:
            IO.println("Sem prato do dia");
    }
}
```

Rodando com `java Dia.java`:

```text saída
Quarta: bolo
```

| Palavra | Papel |
| --- | --- |
| `switch (dia)` | O valor a comparar |
| `case 3:` | “Se for 3, comece aqui” |
| `break` | “Pare, saia do switch” |
| `default` | “Nenhum dos anteriores” |

## Esquecendo a trava

```java SemTrava.java
void main() {
    int dia = 1;

    switch (dia) {
        case 1:
            IO.println("Pastel");
        case 2:
            IO.println("Coxinha");
        case 3:
            IO.println("Bolo");
    }
}
```

Rodando com `java SemTrava.java`:

```text saída
Pastel
Coxinha
Bolo
```

Era segunda-feira, e saiu o cardápio inteiro! O `case` diz só **onde começar**. Sem `break`, ele segue descendo. O nome disso é *fall-through*. E o Java **não reclama**.

## Quando escorregar é de propósito

```java FimDeSemana.java
void main() {
    int dia = 7;

    switch (dia) {
        case 6:
        case 7:
            IO.println("Fechado");
            break;
        default:
            IO.println("Aberto");
    }
}
```

Rodando com `java FimDeSemana.java`:

```text saída
Fechado
```

Os casos 6 e 7 dividem a mesma resposta. É o único uso inocente.

## O que cabe em um switch

Números inteiros, letras, **textos** e opções de um `enum`, que você verá adiante. Não cabe `double` nem `boolean`. E não dá para escrever “maior que 10” na forma clássica: ela só compara **igualdade**.

**if ou switch?**

```fluxo
A pergunta é “qual destas opções?” switch
A pergunta é “maior, menor, entre?” if
```

## Por que ainda aprender

Porque está em toda parte. Desde o Java 14, porém, existe uma forma **sem** escorregador, mais curta e mais segura. É a do [próximo artigo](/conceitos/switch-como-expressao-em-java), e é ela que você deve escrever.

- [ ] Sei o que acontece sem o `break`
- [ ] Reconheço casos agrupados de propósito
- [ ] Sempre escrevo o `default`

> [!nao] Escrever código novo assim
>
> Se o seu Java é 14 ou mais novo, não há motivo. A forma nova impede o erro mais comum da antiga.

> [!atencao] Variáveis vazam entre os casos
>
> Todos os casos dividem as mesmas chaves. Criar `int total` em dois deles dá erro de nome repetido. Quando precisar, abra chaves dentro do `case`.
