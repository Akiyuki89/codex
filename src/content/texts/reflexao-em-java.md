> [!definicao]
>
> **Reflexão** é o programa **olhar para si mesmo** enquanto roda: listar os métodos de uma classe, criar um objeto pelo nome dela, ler um atributo que ele não conhecia quando foi escrito.

> [!analogia] A máquina de raio X
>
> No aeroporto, ninguém sabe o que você pôs na mala. A máquina de **raio X** olha qualquer uma, até de um modelo que nem existia quando a máquina foi feita. É útil justamente por isso. Mas, em casa, para pegar a **sua** escova na **sua** mala, você não usa raio X: abre o zíper.

```animacao
raio-x-java
```

## Olhar por dentro

```java RaioX.java
record Produto(String nome, int preco) {
    boolean barato() { return preco <= 5; }
}

void examinar(Object objeto) throws Exception {
    Class<?> tipo = objeto.getClass();
    IO.println("Classe: " + tipo.getSimpleName());

    for (var parte : tipo.getRecordComponents()) {
        var valor = parte.getAccessor().invoke(objeto);
        IO.println("  " + parte.getName() + " (" + parte.getType().getSimpleName() + ") = " + valor);
    }
}

void main() throws Exception {
    examinar(new Produto("Coxinha", 7));
}
```

Rodando com `java RaioX.java`:

```text saída
Classe: Produto
  nome (String) = Coxinha
  preco (int) = 7
```

O método `examinar` não sabe o que é um `Produto`. Entregue um record de **qualquer** tipo, e ele mostra tudo. `getClass()` devolve a ficha da classe, e dali se pergunta o resto.

## Chamar pelo nome

```java PeloNome.java
class Cozinha {
    public String fritar() { return "chiando"; }
    public String assar() { return "no forno"; }
}

void main() throws Exception {
    var cozinha = new Cozinha();
    for (String acao : List.of("fritar", "assar", "congelar")) {
        IO.println(acao + ": " + cozinha.getClass().getMethod(acao).invoke(cozinha));
    }
}
```

Rodando com `java PeloNome.java`:

```text saída
fritar: chiando
assar: no forno
Exception in thread "main" java.lang.NoSuchMethodException: PeloNome$Cozinha.congelar()
	at java.base/java.lang.Class.getMethod(Class.java:2166)
	at PeloNome.main(PeloNome.java:9)
```

`acao` é um **texto**. O programa procurou um método com aquele nome, e o achou duas vezes. Na terceira, caiu, com o cliente olhando. Escrito do jeito comum, `cozinha.congelar()` **nem compilaria**.

Essa é a troca: a reflexão dá liberdade e tira a rede de proteção.

## Quem vive disso

| Ferramenta | Usa para |
| --- | --- |
| JUnit | Achar os métodos com `@Test` |
| Spring | Achar suas classes e criar os objetos |
| Jackson | Transformar um objeto qualquer em JSON |
| Sua IDE, no depurador | Mostrar os valores |

Todas têm o mesmo problema: precisam lidar com classes que **você** vai escrever, depois delas prontas.

## Limites

- **`private` resiste**, em parte. Dá para pedir passagem com `setAccessible(true)`, e entre módulos o Java nega. Mexer no que é privado de outra pessoa quebra na versão seguinte
- **É mais lenta** que uma chamada comum. Uma vez ao iniciar, não faz diferença
- **A IDE não enxerga**. Renomeou `fritar`? O texto `"fritar"` continua lá, quebrado

**Antes de usar reflexão**

```fluxo
Conheço os tipos? Código comum
Sei o que eles fazem? Interface
São poucos e fechados? Switch com tipo selado
É uma ferramenta para classes desconhecidas? Reflexão
```

- [ ] Sei explicar como o Spring “acha” uma classe
- [ ] Tentei uma interface antes
- [ ] Nunca uso texto vindo do usuário como nome de classe

> [!nao] Usar para furar o private
>
> Se você precisa de um dado escondido, peça um método a quem fez a classe. O muro está ali por algum motivo.

> [!atencao] Nome de classe que vem de fora
>
> Criar um objeto a partir de um texto que o usuário mandou deixa que ele escolha **o que o seu programa executa**. É uma falha grave de segurança. Aceite só nomes de uma lista sua.
