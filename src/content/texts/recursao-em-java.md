> [!definicao]
>
> **Recursão** é um método que **chama a si mesmo** para resolver uma parte menor do mesmo problema. Ela sempre tem um **caso base**: a versão tão simples que não precisa de outra chamada.

> [!analogia] A fila no escuro
>
> Fila do cinema, tudo escuro. Você quer saber a sua posição. Cutuca a pessoa da frente: “**qual a sua posição?**”. Ela também não sabe e cutuca a **próxima**. E assim vai, até a primeira, que vê a tela: “**sou a 1**”. A resposta volta: a segunda diz 2, a terceira diz 3… Quando chega em você, é só **somar um**. Ninguém contou a fila inteira.

```animacao
fila-no-escuro-java
```

## A fila, em código

```java Fila.java
void main() {
    IO.println(posicao(4));
}

int posicao(int pessoasNaFrenteEEu) {
    if (pessoasNaFrenteEEu == 1) {
        return 1;
    }
    return posicao(pessoasNaFrenteEEu - 1) + 1;
}
```

Rodando com `java Fila.java`:

```text saída
4
```

- O `if` é o **caso base**: a primeira da fila responde sozinha
- A última linha é o **passo**: pergunte à da frente e some um

## O exemplo clássico: fatorial

O fatorial de 4 é 4 × 3 × 2 × 1. Olhe de novo: é 4 × **o fatorial de 3**. Esse “de novo” é o cheiro de recursão.

```java Fatorial.java
void main() {
    IO.println(fatorial(4));
}

int fatorial(int n) {
    IO.println("pergunto: fatorial de " + n);
    if (n == 1) return 1;
    int resposta = n * fatorial(n - 1);
    IO.println("respondo: " + n + "! = " + resposta);
    return resposta;
}
```

Rodando com `java Fatorial.java`:

```text saída
pergunto: fatorial de 4
pergunto: fatorial de 3
pergunto: fatorial de 2
pergunto: fatorial de 1
respondo: 2! = 2
respondo: 3! = 6
respondo: 4! = 24
24
```

As perguntas **descem** até o 1. As respostas **sobem**. Cada chamada fica esperando a de baixo.

## Sem caso base

```java Infinita.java
void main() {
    descer(1);
}

void descer(int n) {
    descer(n + 1);
}
```

Rodando com `java Infinita.java`:

```text saída
Exception in thread "main" java.lang.StackOverflowError
	at Infinita.descer(Infinita.java:6)
```

Cada chamada à espera ocupa um lugar na **pilha**, uma região da memória. Se nunca param de empilhar, ela transborda: `StackOverflowError`. Sim, é daí que vem o nome daquele site famoso.

## Precisava mesmo?

Para fila e fatorial, um `for` é mais simples e mais rápido. A recursão compensa quando há **coisas dentro de coisas**, sem saber quantos níveis:

```java Pastas.java
void main() {
    IO.println(contar(new File("escola")));
}

int contar(File lugar) {
    if (lugar.isFile()) return 1;
    int total = 0;
    for (File dentro : lugar.listFiles()) {
        total += contar(dentro);
    }
    return total;
}
```

Criei uma pasta `escola` com 5 arquivos, espalhados em subpastas:

```text saída
5
```

Uma pasta contém arquivos **e outras pastas**. O método não precisa saber a profundidade: para cada pasta, faz a mesma pergunta.

| Use laço | Use recursão |
| --- | --- |
| Uma lista em linha reta | Pastas, comentários com respostas, árvores |
| Muitas repetições, milhares | Poucos níveis |

- [ ] Escrevo o caso base **primeiro**
- [ ] Cada chamada chega mais perto dele
- [ ] Pergunto se um `for` não seria mais simples

> [!nao] Tentar seguir tudo na cabeça
>
> Depois da terceira chamada, qualquer um se perde. Confie: se o caso base está certo e o passo está certo, o conjunto está certo.

> [!atencao] O Java não economiza a pilha
>
> Algumas linguagens transformam certas recursões em laço por conta própria. O Java, não. Alguns milhares de níveis e ela transborda.
