> [!definicao]
>
> O **contexto de persistência** é o conjunto de entidades que um `EntityManager` está **acompanhando**. Uma entidade ali dentro está **gerenciada**: mudou no Java, muda no banco, sem você pedir.

> [!analogia] O desenho na mesa da professora
>
> Enquanto o seu desenho está **na mesa dela**, a professora vê tudo. Você pinta o sol de amarelo, e, na hora de recolher, é assim que vai para o mural. Ninguém precisa avisar. Levou o desenho **para casa**? Pode pintar o que quiser: o mural não muda. Se quiser, traga de volta, e ela **copia** as mudanças para o desenho que está com ela.

```animacao
mesa-da-professora-java
```

## Os quatro estados

| Estado | O que é | Muda no banco? |
| --- | --- | --- |
| **Nova** (*transient*) | Acabei de criar com `new` | Não, o banco nem sabe |
| **Gerenciada** (*managed*) | Buscada ou gravada por este `em` | **Sim**, sozinha |
| **Solta** (*detached*) | O `em` que a buscou já fechou | Não |
| **Removida** (*removed*) | Marcada com `em.remove` | Será apagada |

**O caminho comum**

```fluxo
new -> persist -> gerenciada -> fim da transação -> solta
```

## Gravou sem eu mandar

```java Mesa.java
void main() {
    try (var fabrica = Banco.abrir(Produto.class)) {
        fabrica.runInTransaction(em -> {
            Produto bolo = em.find(Produto.class, 1L);
            bolo.mudarPreco(700);
            IO.println("não chamei nenhum save");
        });
        IO.println("transação terminou");
    }
}
```

Rodando com `java Mesa.java`:

```text saída
Hibernate: select p1_0.id,p1_0.centavos,p1_0.nome from Produto p1_0 where p1_0.id=?
não chamei nenhum save
Hibernate: update Produto set centavos=?,nome=? where id=?
transação terminou
```

O `update` apareceu **no fim**. O Hibernate guardou uma cópia de como o bolo era, comparou com como ficou e escreveu a diferença. Isso se chama *dirty checking*.

Ótimo quando você sabe. Assustador quando não: mudar uma entidade “só para mostrar na tela”, dentro de uma transação, **grava**.

## Uma linha, um objeto

```java Mesmo.java
void main() {
    try (var fabrica = Banco.abrir(Produto.class)) {
        fabrica.runInTransaction(em -> {
            Produto a = em.find(Produto.class, 1L);
            Produto b = em.find(Produto.class, 1L);
            IO.println("é o mesmo objeto? " + (a == b));
        });
    }
}
```

Rodando com `java Mesmo.java`:

```text saída
Hibernate: select p1_0.id,p1_0.centavos,p1_0.nome from Produto p1_0 where p1_0.id=?
é o mesmo objeto? true
```

Duas buscas, **um** `select`. O contexto lembra do que já trouxe. Dentro de uma transação, a mesma linha é sempre o mesmo objeto.

## Fora da mesa

```java Casa.java
void main() {
    try (var fabrica = Banco.abrir(Produto.class)) {
        Produto bolo = fabrica.callInTransaction(em -> em.find(Produto.class, 1L));

        bolo.mudarPreco(1);   // já está solta: ninguém vê
        int noBanco = fabrica.callInTransaction(em -> em.find(Produto.class, 1L).centavos());
        IO.println("no Java: " + bolo.centavos() + ", no banco: " + noBanco);
    }
}
```

Rodando com `java Casa.java`:

```text saída
Hibernate: select p1_0.id,p1_0.centavos,p1_0.nome from Produto p1_0 where p1_0.id=?
Hibernate: select p1_0.id,p1_0.centavos,p1_0.nome from Produto p1_0 where p1_0.id=?
no Java: 1, no banco: 700
```

Para trazer de volta, `em.merge(bolo)`. Ele busca a linha, **copia** os valores e devolve a versão gerenciada. A sua continua solta. Quem escreve `em.merge(bolo); bolo.mudarPreco(800);` perde a segunda mudança.

Na prática, há um jeito mais simples: em vez de carregar o objeto solto por aí, receba o **número**, busque de novo e mude dentro da transação.

## O erro mais famoso

`LazyInitializationException: ... no session` quer dizer: você tentou abrir uma lista preguiçosa de uma entidade **solta**. O `em` já fechou, e não há quem vá ao banco. A cura é buscar o que a tela precisa **dentro** da transação.

- [ ] Mudo entidades só dentro de uma transação
- [ ] Para mostrar dados, uso um `record`, e não a entidade
- [ ] Guardo o que o `merge` devolve

> [!nao] Quando o SQL sai
>
> Mudanças ficam acumuladas até o *flush*, que acontece antes do `commit` e antes de consultas que dependam delas. Por isso o erro de uma regra do banco às vezes aparece longe da linha que o causou.

> [!atencao] Contexto gigante
>
> Buscar cem mil entidades em uma transação enche a memória, e cada *flush* compara todas. Para lotes, limpe com `em.clear()` a cada mil, ou use um `update` direto.
