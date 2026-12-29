> [!definicao]
>
> **Decorator** e **Proxy** são objetos que **embrulham** outro e cumprem a **mesma interface**. Quem usa nem percebe. O decorator **acrescenta** algo. O proxy **controla o acesso**: adia, guarda, recusa.

> [!analogia] A capinha do celular
>
> O celular é o mesmo, com a mesma tela e os mesmos botões. A capinha **acrescenta** proteção, e dá para pôr outra por cima, com cordão. Isso é o decorator. Já a **trava de criança** tem a mesma tela, e, quando a criança tenta comprar um jogo, ela não deixa passar. É o proxy. Nos dois casos, ninguém abriu o celular.

```animacao
capinha-do-celular-java
```

## Embrulhos em volta

```java Capinhas.java
interface Cardapio { int preco(String prato); }

class DoBanco implements Cardapio {
    public int preco(String prato) { IO.println("      (foi ao banco)"); return prato.length() * 300; }
}

record ComAviso(Cardapio dentro) implements Cardapio {                      // decorator
    public int preco(String prato) {
        IO.println("  pediram: " + prato);
        return dentro.preco(prato);
    }
}

record ComMemoria(Cardapio dentro, Map<String, Integer> guardados) implements Cardapio {   // proxy
    public int preco(String prato) { return guardados.computeIfAbsent(prato, dentro::preco); }
}

void main() {
    Cardapio c = new ComAviso(new ComMemoria(new DoBanco(), new HashMap<>()));
    IO.println(c.preco("bolo"));
    IO.println(c.preco("bolo"));

    IO.println("--- na outra ordem");
    Cardapio d = new ComMemoria(new ComAviso(new DoBanco()), new HashMap<>());
    d.preco("bolo");
    d.preco("bolo");
}
```

Rodando com `java Capinhas.java`:

```text saída
  pediram: bolo
      (foi ao banco)
1200
  pediram: bolo
1200
--- na outra ordem
  pediram: bolo
      (foi ao banco)
```

`DoBanco` não mudou uma linha e ganhou aviso e memória. E veja a segunda parte: com a memória **por fora**, o segundo pedido nem chega ao aviso. Mesmas peças, outra ordem, outro resultado.

## Você já usou

```java
new BufferedReader(new InputStreamReader(new FileInputStream("lista.txt")));
Collections.unmodifiableList(lista);
```

A primeira é um embrulho dentro do outro: arquivo, letras, memória. A segunda é um proxy: tem cara de lista e recusa o `add`.

## Um proxy para qualquer interface

Escrever à mão um embrulho com trinta métodos cansa. O Java cria um **na hora**:

```java Dinamico.java
import java.lang.reflect.*;

interface Cozinha { String assar(String o); void lavar(); }

class DaLia implements Cozinha {
    public String assar(String o) { return o + " assado"; }
    public void lavar() { }
}

@SuppressWarnings("unchecked")
<T> T vigiar(T alvo, Class<T> tipo) {
    return (T) Proxy.newProxyInstance(tipo.getClassLoader(), new Class<?>[] {tipo}, (p, metodo, args) -> {
        IO.println("-> " + metodo.getName() + " " + (args == null ? "" : Arrays.toString(args)));
        try { return metodo.invoke(alvo, args); }
        catch (InvocationTargetException e) { throw e.getCause(); }
    });
}

void main() {
    Cozinha c = vigiar(new DaLia(), Cozinha.class);
    IO.println(c.assar("bolo"));
    c.lavar();
    IO.println(c.getClass().getSimpleName().replaceAll("\\d+", "N"));
}
```

Rodando com `java Dinamico.java`:

```text saída
-> assar [bolo]
bolo assado
-> lavar 
$ProxyN
```

A classe `$ProxyN` não existe em arquivo nenhum. É assim que funcionam o `@Transactional`, o `@Cacheable` e o repositório do Spring Data, que nem tem implementação sua.

E isso explica a armadilha mais famosa do Spring: chamar um método **da própria classe** não passa pelo embrulho. Você está dentro do celular, e a capinha está do lado de fora.

## Qual é qual

| | Decorator | Proxy |
| --- | --- | --- |
| Intenção | Acrescentar | Controlar |
| Chama o de dentro? | Sempre | Se quiser |
| Quem monta | Você, empilhando | Em geral, uma ferramenta |
| Exemplo | Registrar, medir, compactar | Cache, permissão, carregar depois |

No código, os dois são quase iguais. O nome só conta a **intenção**.

- [ ] O embrulho cumpre a mesma promessa do original
- [ ] A ordem foi escolhida, e não sorteada
- [ ] Os erros atravessam sem virar outra coisa
- [ ] São poucos: com cinco, ninguém acha o defeito

> [!nao] Só interfaces
>
> O `Proxy` do Java exige uma interface. Para embrulhar uma **classe**, o Spring cria uma subclasse. Por isso ela não pode ser `final`.

> [!atencao] Embrulho que muda a promessa
>
> Se o cardápio devolvia zero para prato desconhecido, e a memória passa a devolver `null`, não é mais um embrulho: é um defeito escondido.
