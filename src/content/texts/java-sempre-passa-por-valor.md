> [!definicao]
>
> Ao chamar um método, o Java **copia** o valor para o parâmetro. Sempre. Quando a variável guarda um objeto, o que se copia é o **endereço** dele, e não o objeto.

> [!analogia] O endereço em um papelzinho
>
> Você anota o seu endereço num papel e dá ao pintor. Ele tem uma **cópia** do endereço. Se ele rabisca o papel e escreve o endereço **da vizinha**, a sua casa continua onde estava. Mas se ele **vai até lá** e pinta o muro, o muro está pintado, e você vê ao chegar. Rabiscar o papel é uma coisa. Usar o endereço é outra.

```animacao
endereco-no-papelzinho-java
```

## Com número: cópia, e pronto

```java Numero.java
void main() {
    int preco = 7;
    aumentar(preco);
    IO.println(preco);
}

void aumentar(int preco) {
    preco = preco + 1;
    IO.println("lá dentro: " + preco);
}
```

Rodando com `java Numero.java`:

```text saída
lá dentro: 8
7
```

O `preco` de dentro é **outra** variável, com o mesmo nome por coincidência. Mudou a cópia; a original nem soube.

Para que mude do lado de fora, **devolva**:

```java Devolve.java
void main() {
    int preco = 7;
    preco = aumentar(preco);
    IO.println(preco);
}

int aumentar(int preco) {
    return preco + 1;
}
```

Rodando com `java Devolve.java`:

```text saída
8
```

## Com objeto: pintar o muro

```java Muro.java
void main() {
    int[] precos = {7, 5};
    aumentarTodos(precos);
    IO.println(Arrays.toString(precos));
}

void aumentarTodos(int[] lista) {
    for (int i = 0; i < lista.length; i++) {
        lista[i]++;
    }
}
```

Rodando com `java Muro.java`:

```text saída
[8, 6]
```

Mudou! O método recebeu uma cópia do **endereço**, foi até lá e mexeu no array. Só existe um array.

## Com objeto: rabiscar o papel

```java Papel.java
void main() {
    int[] precos = {7, 5};
    trocar(precos);
    IO.println(Arrays.toString(precos));
}

void trocar(int[] lista) {
    lista = new int[] {99, 99};
}
```

Rodando com `java Papel.java`:

```text saída
[7, 5]
```

Nada mudou. `lista =` só fez a **cópia** apontar para outra casa. O endereço guardado em `precos` continua o mesmo.

| Dentro do método | De fora, você percebe? |
| --- | --- |
| `parametro = outraCoisa` | **Nunca** |
| `parametro[0] = 99` | **Sim** |
| `parametro.mudarAlgo()` | **Sim**, se o objeto puder mudar |

## “Então é por referência?”

Você vai ler essa discussão pela internet. A resposta exata: é **por valor**, e o valor é uma referência. Se fosse por referência de verdade, o `trocar` acima teria funcionado.

## Usar isso a seu favor

Um método que altera o que recebeu surpreende quem chama. Prefira devolver algo novo e deixar o original quieto:

```java SemSurpresa.java
void main() {
    int[] precos = {7, 5};
    int[] novos = comAumento(precos);
    IO.println(Arrays.toString(precos) + " -> " + Arrays.toString(novos));
}

int[] comAumento(int[] lista) {
    int[] copia = lista.clone();
    for (int i = 0; i < copia.length; i++) copia[i]++;
    return copia;
}
```

Rodando com `java SemSurpresa.java`:

```text saída
[7, 5] -> [8, 6]
```

- [ ] Sei prever se a mudança aparece do lado de fora
- [ ] Devolvo o valor novo quando é número ou texto
- [ ] Evito alterar o que recebi sem avisar no nome

> [!nao] Contar com a alteração escondida
>
> `calcularTotal(pedido)` que, de passagem, zera o pedido vai custar uma tarde de alguém. Se altera, diga no nome: `zerar(pedido)`.

> [!atencao] String parece exceção, e não é
>
> O endereço é copiado como em qualquer objeto. Só que ninguém consegue “pintar o muro” de uma String, porque ela [não muda](/conceitos/string-nao-muda-em-java).
