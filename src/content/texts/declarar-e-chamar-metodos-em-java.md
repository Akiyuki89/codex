> [!definicao]
>
> Um **método** é um pedaço de código com **nome**. **Declarar** é escrever o que ele faz. **Chamar** é pedir que faça. Em outras linguagens, a mesma ideia se chama **função**.

> [!analogia] O botão da pipoca
>
> No micro-ondas há um botão **PIPOCA**. Alguém, um dia, ensinou a ele: potência alta, três minutos, apitar no fim. Você não precisa saber nada disso. Aperta **uma vez**, e tudo acontece. Quer de novo? Aperta de novo. E, se a fábrica melhorar a receita, o **seu dedo** faz o mesmo gesto. Método é esse botão.

```animacao
botao-da-pipoca-java
```

## Ensinar e mandar

```java Cabecalho.java
void main() {
    cabecalho();
    IO.println("Coxinha  7");
    cabecalho();
    IO.println("Suco     5");
}

void cabecalho() {
    IO.println("==============");
    IO.println("CANTINA DA LIA");
    IO.println("==============");
}
```

Rodando com `java Cabecalho.java`:

```text saída
==============
CANTINA DA LIA
==============
Coxinha  7
==============
CANTINA DA LIA
==============
Suco     5
```

Você escreveu o cabeçalho **uma** vez e usou **duas**.

| Pedaço | Papel |
| --- | --- |
| `void` | “Não devolve nada”: só faz |
| `cabecalho` | O nome do botão |
| `( )` | Espaço para informações. Aqui, nenhuma |
| `{ ... }` | O que acontece ao apertar |
| `cabecalho();` | Apertar |

Repare que o `main` também é um método. A diferença é que quem o chama é **o Java**, no começo.

## O caminho que o programa faz

**Chamar é ir e voltar**

```fluxo
main chega em cabecalho()
Pula para dentro do método
Executa as três linhas
Volta para onde parou
Segue na linha seguinte
```

Ele sempre **volta**. Esse vaivém é o que permite montar um programa grande com peças pequenas.

A ordem em que você escreve os métodos no arquivo não importa. O `cabecalho` está embaixo, e o `main` o encontra.

## Por que dar esse trabalho

**Sem repetir.** A Lia mudou o nome da cantina? Um conserto, e todos os lugares se ajeitam.

**Para ler melhor.** Compare um `main` de 80 linhas com este:

```java
void main() {
    mostrarCardapio();
    anotarPedido();
    fecharConta();
}
```

Dá para entender o programa inteiro sem abrir nenhum dos três.

## Dar nomes

Método **faz** algo, então o nome é um **verbo**: `mostrarCardapio`, `calcularTroco`, `enviarPedido`. Se você só consegue descrevê-lo com “e” no meio, como `calcularEMostrarEGravar`, ele são três.

## O jeito clássico

Dentro de `public class`, com o `main` antigo, aparece uma palavra a mais, `static`:

```java
public class Cantina {
    public static void main(String[] args) {
        cabecalho();
    }

    static void cabecalho() {
        System.out.println("CANTINA DA LIA");
    }
}
```

Por enquanto, aceite: se o `main` tem `static`, os métodos que ele chama direto também precisam ter. O motivo vem no próximo módulo, o de classes.

- [ ] Sei a diferença entre declarar e chamar
- [ ] Uso verbos nos nomes
- [ ] Transformo em método o que escrevi duas vezes

> [!nao] Esquecer os parênteses
>
> `cabecalho;` não chama nada, e nem compila. São os parênteses que apertam o botão.

> [!atencao] Declarado não é executado
>
> Um método que ninguém chama fica ali, quieto, para sempre. Se “nada aconteceu”, confira se há uma chamada.
