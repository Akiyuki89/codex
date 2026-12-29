> [!definicao]
>
> O **JIT** (*just-in-time*, na hora) é um compilador que trabalha **enquanto o programa roda**. Ele pega os métodos mais usados e os transforma em instruções do próprio processador, muito mais rápidas.

> [!analogia] O caminho da escola nova
>
> No primeiro dia, a Eva vai com o **mapa na mão**, lendo rua por rua. Na segunda semana, ela já sabe de cor. Na terceira, descobriu que dá para **cortar pela praça**. Ninguém ensina o atalho no primeiro dia, porque ele só vale a pena em um caminho que se repete. E se a praça fechar para obra? Ela volta ao mapa, sem drama, e aprende outro.

```animacao
caminho-da-escola-java
```

## Ver acontecer

O mesmo cálculo, repetido vinte mil vezes. Medimos o tempo das primeiras dez e das últimas dez:

```java Aquecer.java
int calcular(int base) {
    int soma = 0;
    for (int i = 1; i <= 2_000; i++) soma += (base ^ i) % 7;
    return soma;
}

void main() {
    int vezes = 20_000;
    long[] tempos = new long[vezes];
    int guarda = 0;
    for (int v = 0; v < vezes; v++) {
        long inicio = System.nanoTime();
        guarda += calcular(v);
        tempos[v] = System.nanoTime() - inicio;
    }
    IO.println("primeiras 10: " + Arrays.stream(tempos, 0, 10).sum() / 10_000 + " µs cada");
    IO.println("últimas 10:   " + Arrays.stream(tempos, vezes - 10, vezes).sum() / 10_000 + " µs cada");
    if (guarda == 42) IO.println("só para a conta não ser jogada fora");
}
```

Rodando com `java Aquecer.java`:

```text saída
primeiras 10: 14 µs cada
últimas 10:   1 µs cada
```

O código é o mesmo. O que mudou foi o **quanto a JVM já sabia** sobre ele. Esse tempo inicial tem nome: **aquecimento**.

Desligando o JIT, com `-Xint`, as últimas nunca melhoram:

```text saída
primeiras 10: 10 µs cada
últimas 10:   10 µs cada
```

## Os dois compiladores

**O caminho de um método muito usado**

```fluxo
interpretador: lê passo a passo -> C1: compila rápido -> C2: compila com capricho
```

| | Entra quando | O código que ele faz |
| --- | --- | --- |
| Interpretador | Sempre, no começo | Lento, mas começa já |
| C1 | O método se repetiu um pouco | Bom, e fica anotando o que acontece |
| C2 | Repetiu **muito** | Muito rápido, feito com as anotações do C1 |

## O que ele faz com o seu código

- **Copia** o método pequeno para dentro de quem chama (*inlining*). Chamar métodos curtos sai de graça
- **Apaga** contas cujo resultado ninguém usa
- **Não cria** objetos que nascem e morrem dentro do mesmo método
- **Aposta**: se até hoje toda `Forma` foi um `Circulo`, ele escreve direto a versão do círculo

E se um dia chegar um `Quadrado`? Ele percebe, **joga fora** o que compilou e recomeça. Isso se chama *deoptimization*. Você só nota um soluço.

## O que isso muda para você

**Métodos curtos e claros.** São os que o JIT entende melhor. Escrever código torto “para ajudar a máquina” costuma atrapalhar.

**Servidor recém-ligado é lento.** Os primeiros pedidos pegam o mapa na mão. Alguns times mandam pedidos de treino antes de abrir a porta.

**Medir exige cuidado.** Rodar uma vez com cronômetro mede o aquecimento. Existe uma ferramenta própria para isso, o JMH.

- [ ] Não comparei dois códigos com uma única execução
- [ ] Sei que os primeiros segundos são diferentes
- [ ] Preferi o código claro

> [!nao] Espiar
>
> `java -XX:+PrintCompilation` escreve uma linha para cada método compilado. O número de 1 a 4 é o nível: até 3 é o C1, e 4 é o C2.

> [!atencao] O teste que mede o vazio
>
> Você calcula algo mil vezes e não usa o resultado. O JIT nota e apaga a conta. O cronômetro mostra quase zero, e você anuncia o código mais rápido do mundo.
