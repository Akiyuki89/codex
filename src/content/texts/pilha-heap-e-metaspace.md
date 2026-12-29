> [!definicao]
>
> A JVM separa a memória por **tipo de uso**. A **pilha** (*stack*) guarda o que cada método está fazendo agora. O **heap** guarda os objetos. O **metaspace** guarda a descrição das classes.

> [!analogia] A pilha de pratos e o armário
>
> O Rui lava pratos. O que chega vai **em cima**, e ele sempre pega o de cima. Acabou, o prato sai. Essa é a pilha: rápida, em ordem, e se você empilhar demais, **cai**. Já as panelas ficam no **armário**, sem ordem, e qualquer pessoa da cozinha pode usar. Alguém precisa passar de vez em quando tirando o que ninguém usa mais. Na parede, há um quadro com o desenho de cada panela. Ele muda muito pouco.

```animacao
pratos-e-armario-java
```

## O que vai para onde

```java
void main() {
    int mesas = 4;                          // na pilha
    var bolo = new Produto("bolo", 650);    // o objeto no heap, a seta na pilha
    servir(bolo);                           // um prato novo em cima
}
```

- `mesas` é um número. Mora **na pilha**, dentro do prato do `main`
- `bolo` é uma **seta**. A seta mora na pilha, e o objeto, no heap
- `servir(bolo)` põe outro prato em cima, com uma **cópia da seta**. O objeto continua sendo um só
- Quando `servir` termina, o prato dele some, com tudo o que tinha

| | Pilha | Heap | Metaspace |
| --- | --- | --- | --- |
| Guarda | Métodos em andamento e variáveis locais | Objetos e arrays | Classes |
| De quem é | Uma por thread | De todas | De todas |
| Quem limpa | O fim do método | O coletor de lixo | Quase nunca |
| Tamanho comum | 1 MB por thread | Um quarto da memória | Sem limite fixo |
| Quando enche | `StackOverflowError` | `OutOfMemoryError: Java heap space` | `OutOfMemoryError: Metaspace` |

## Encher a pilha

```java Pratos.java
int altura = 0;

void empilhar() {
    altura++;
    empilhar();
}

void main() {
    try {
        empilhar();
    } catch (StackOverflowError e) {
        IO.println("caiu tudo. passou de 5 mil pratos? " + (altura > 5000));
    }
}
```

Rodando com `java Pratos.java`:

```text saída
caiu tudo. passou de 5 mil pratos? true
```

Quase sempre é uma **recursão** que esqueceu de parar. Aumentar a pilha só faz cair mais tarde.

## Encher o heap

```java Armario.java
void main() {
    var panelas = new ArrayList<byte[]>();
    while (true) panelas.add(new byte[1024 * 1024]);
}
```

O `-Xmx32m` dá um armário bem pequeno, de 32 MB:

```text saída
Exception in thread "main" java.lang.OutOfMemoryError: Java heap space
```

Repare: o problema não foi **criar** muitos objetos. Foi **guardar** todos em uma lista. Se a lista não segurasse, o coletor teria jogado fora, e o laço rodaria para sempre.

## A memória fora das três

O programa ocupa mais do que o heap. Somam-se as pilhas, o metaspace, o código compilado pelo JIT, e a memória que bibliotecas de rede pedem por conta própria. Por isso um heap de 512 MB em um contêiner de 512 MB **não cabe**. O sistema derruba o processo, e no log do Java não aparece erro nenhum.

- [ ] Sei em qual área o erro aconteceu
- [ ] O contêiner tem folga além do heap
- [ ] Antes de aumentar, olhei quem está enchendo

> [!nao] Threads virtuais
>
> A pilha delas fica guardada **no heap** e cresce aos poucos. É por isso que cabem cem mil. Uma thread comum reserva a pilha dela fora dali.

> [!atencao] Objeto na pilha, objeto no heap
>
> A regra prática é “objeto vai para o heap”. Só que o JIT, quando vê que um objeto não sai do método, às vezes nem o cria. Não tente adivinhar. Escreva simples e meça.
