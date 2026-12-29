> [!definicao]
>
> **`Map`** guarda **pares**: uma **chave** e o seu **valor**. Você busca pela chave. Cada chave existe **uma vez**; o valor pode se repetir.

> [!analogia] O guarda-volumes
>
> Você entrega a mochila e recebe uma ficha: **número 27**. Na volta, ninguém abre os armários um por um: mostra a ficha, e a moça vai **direto** ao 27. Não existem duas fichas 27. E, se você perguntar pela 99, que não foi entregue, ela responde: “não tem **nada**”.

```animacao
guarda-volumes-java
```

## Guardar e buscar

```java Guarda.java
void main() {
    Map<String, Integer> precos = new HashMap<>();
    precos.put("coxinha", 7);
    precos.put("suco", 5);
    precos.put("suco", 6);

    IO.println(precos.get("suco"));
    IO.println(precos.get("lasanha"));
    IO.println(precos.getOrDefault("lasanha", 0));
    IO.println(precos.containsKey("coxinha"));
}
```

Rodando com `java Guarda.java`:

```text saída
6
null
0
true
```

O segundo `put` do suco **trocou** o 5 pelo 6. E a lasanha, que não existe, devolveu `null`. Cuidado com ele: `int p = precos.get("lasanha");` cai, porque null não vira número.

## Percorrer

```java Percorrer.java
void main() {
    var precos = new TreeMap<>(Map.of("suco", 6, "bolo", 5, "coxinha", 7));

    for (var par : precos.entrySet()) {
        IO.println(par.getKey() + " custa " + par.getValue());
    }
    IO.println(precos.keySet() + " " + precos.values());
}
```

Rodando com `java Percorrer.java`:

```text saída
bolo custa 5
coxinha custa 7
suco custa 6
[bolo, coxinha, suco] [5, 7, 6]
```

`entrySet()` dá os pares. Se só interessam as chaves ou os valores, `keySet()` e `values()`.

## Contar: o uso mais famoso

Quantas vezes cada item foi pedido?

```java Contar.java
void main() {
    var pedidos = List.of("suco", "bolo", "suco", "suco", "coxinha");
    Map<String, Integer> vezes = new TreeMap<>();

    for (String item : pedidos) {
        vezes.merge(item, 1, Integer::sum);
    }
    IO.println(vezes);
}
```

Rodando com `java Contar.java`:

```text saída
{bolo=1, coxinha=1, suco=3}
```

`merge(item, 1, Integer::sum)` diz: “se não existe, guarde **1**; se existe, **some** 1 ao que está lá”. Sem ele, seriam um `if` e três linhas.

Para **agrupar**, o par é uma lista:

```java Agrupar.java
void main() {
    Map<Integer, List<String>> porMesa = new TreeMap<>();
    porMesa.computeIfAbsent(4, m -> new ArrayList<>()).add("Bia");
    porMesa.computeIfAbsent(2, m -> new ArrayList<>()).add("Rui");
    porMesa.computeIfAbsent(4, m -> new ArrayList<>()).add("Ana");
    IO.println(porMesa);
}
```

Rodando com `java Agrupar.java`:

```text saída
{2=[Rui], 4=[Bia, Ana]}
```

“Se a mesa ainda não tem lista, crie uma. Depois ponha a pessoa”.

| Classe | Ordem das chaves |
| --- | --- |
| `HashMap` | Nenhuma prometida. **A padrão** |
| `LinkedHashMap` | A de entrada |
| `TreeMap` | Crescente |

- [ ] Tratei a chave que não existe
- [ ] Usei `merge` para contar
- [ ] A chave é um valor que não muda

> [!nao] Dois gets seguidos
>
> `if (m.get(k) != null) usar(m.get(k))` procura duas vezes. Guarde em uma variável, ou use `getOrDefault`.

> [!atencao] Chave que muda
>
> Se você alterar o objeto usado como chave, o par fica na gaveta antiga, e a busca abre a nova. Use textos, números, enums e records.
