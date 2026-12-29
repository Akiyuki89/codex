> [!definicao]
>
> **`ConcurrentModificationException`** aparece quando a coleção é **alterada enquanto** alguém a percorre. O jeito certo de tirar itens é **`removeIf`**.

> [!analogia] Contar carneirinhos
>
> Você conta as crianças da excursão, da primeira à última. No meio, alguém tira uma da fila, e as de trás **dão um passo à frente**. Você continua do número seis, e **pulou** uma. O Java prefere gritar: “mexeram na fila, essa contagem não vale!”.

```animacao
contar-a-fila-java
```

## O erro

```java Mexeu.java
void main() {
    var pedidos = new ArrayList<>(List.of("suco", "bolo", "suco", "coxinha"));
    for (String p : pedidos) {
        if (p.equals("suco")) pedidos.remove(p);
    }
}
```

Rodando com `java Mexeu.java`:

```text saída
Exception in thread "main" java.util.ConcurrentModificationException
	at java.base/java.util.ArrayList$Itr.checkForComodification(ArrayList.java:1096)
	at java.base/java.util.ArrayList$Itr.next(ArrayList.java:1050)
	at Mexeu.main(Mexeu.java:3)
```

*Concurrent* significa “ao mesmo tempo”. Não precisa haver duas pessoas: aqui foi o próprio laço que mexeu no que percorria.

## O certo

```java Certo.java
void main() {
    var pedidos = new ArrayList<>(List.of("suco", "bolo", "suco", "coxinha"));
    pedidos.removeIf(p -> p.equals("suco"));
    IO.println(pedidos);
}
```

Rodando com `java Certo.java`:

```text saída
[bolo, coxinha]
```

“Remova **se** for suco”. O `p -> ...` é uma lambda: para cada `p`, responde sim ou não. É mais curto, mais claro e mais rápido.

## Pior que o erro: o silêncio

Com o `for` de contador, não há exceção. E o resultado está errado:

```java Pulou.java
void main() {
    var pedidos = new ArrayList<>(List.of("bolo", "suco", "suco", "coxinha"));
    for (int i = 0; i < pedidos.size(); i++) {
        if (pedidos.get(i).equals("suco")) pedidos.remove(i);
    }
    IO.println(pedidos);
}
```

Rodando com `java Pulou.java`:

```text saída
[bolo, suco, coxinha]
```

Sobrou um suco! Ao tirar o da posição 1, o outro **andou** para a 1, e o laço já ia para a 2.

## As outras saídas

| Situação | Faça |
| --- | --- |
| Tirar por uma condição | `removeIf` |
| Tirar **e** fazer algo mais com ele | `Iterator` |
| A original deve continuar | Monte **outra** lista |
| Mapa | `mapa.values().removeIf(...)` |

O `Iterator` é o dedo que aponta para o atual, e sabe tirá-lo com segurança:

```java Dedo.java
void main() {
    var pedidos = new ArrayList<>(List.of("suco", "bolo", "suco"));
    var dedo = pedidos.iterator();
    while (dedo.hasNext()) {
        String p = dedo.next();
        if (p.equals("suco")) {
            IO.println("cancelando " + p);
            dedo.remove();
        }
    }
    IO.println(pedidos);
}
```

Rodando com `java Dedo.java`:

```text saída
cancelando suco
cancelando suco
[bolo]
```

O `for`-each usa um desses por baixo. É ele que percebe a mudança e reclama.

E **pôr** itens durante o laço? Guarde em uma segunda lista e faça `addAll` depois.

- [ ] Não altero a coleção dentro do for-each
- [ ] `removeIf` é a minha primeira ideia
- [ ] Testei com dois itens **vizinhos** para tirar

> [!nao] Resolver com try/catch
>
> Calar a exceção deixa a coleção pela metade: alguns saíram, outros não. O erro está avisando do defeito.

> [!atencao] Às vezes passa
>
> Se o removido for o **penúltimo**, o for-each termina sem reclamar, e o último nem é visto. O teste passa, e o defeito fica esperando.
