> [!definicao]
>
> **Cache** é guardar o resultado de um trabalho caro para usar de novo. No Spring, **@Cacheable** em um método faz isso: na segunda vez com os mesmos dados, o método **nem roda**.

> [!analogia] A tabuada de cor
>
> Quanto é 7 vezes 8? Quem decorou responde **56** na hora. Quem não decorou soma sete vezes o oito. Decorar vale a pena porque o resultado **nunca muda**. Agora decore o preço do tomate. Você responde rápido, com toda a confiança, o preço da **semana passada**. Cache é decorar. A velocidade é fácil. Saber quando esquecer é que dá trabalho.

```animacao
tabuada-de-cor-java
```

## Duas etiquetas

```yaml src/main/resources/application.yml
spring:
  cache:
    cache-names: cardapio
    caffeine:
      spec: maximumSize=500,expireAfterWrite=10m
```

O **Caffeine** é uma biblioteca de cache que guarda na memória do programa. Junto com `spring-boot-starter-cache`, o Boot a usa sozinho. A linha `spec` diz: no máximo 500 itens, e cada um vale por 10 minutos.

```java src/main/java/cantina/Cardapio.java
package cantina;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.cache.annotation.*;
import org.springframework.stereotype.Service;

@Service
class Cardapio {
    private final Map<String, Integer> banco = new ConcurrentHashMap<>(Map.of("café", 500, "bolo", 800));

    @Cacheable("cardapio")
    public Integer preco(String produto) {
        System.out.println(">   (fui ao banco buscar " + produto + ")");
        return banco.get(produto);
    }

    @CacheEvict(cacheNames = "cardapio", key = "#produto")
    public void reajustar(String produto, int centavos) { banco.put(produto, centavos); }

    public void reajustarSemAvisar(String produto, int centavos) { banco.put(produto, centavos); }
}
```

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.springframework.boot.CommandLineRunner;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.stereotype.Component;

@Component
@EnableCaching
class AoAbrir implements CommandLineRunner {
    private final Cardapio cardapio;
    AoAbrir(Cardapio cardapio) { this.cardapio = cardapio; }

    private void ver(String p) { System.out.println("> " + p + ": " + cardapio.preco(p)); }

    public void run(String... args) {
        ver("café");
        ver("café");
        cardapio.reajustar("café", 550);
        ver("café");
        cardapio.reajustarSemAvisar("café", 999);
        ver("café");
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
>   (fui ao banco buscar café)
> café: 500
> café: 500
>   (fui ao banco buscar café)
> café: 550
> café: 550
```

A segunda consulta não foi ao banco. Depois do reajuste com `@CacheEvict`, foi de novo, e trouxe 550. No último caso, o preço no banco é 999, e a resposta continuou **550**. Ninguém avisou o cache.

## A chave

O que identifica cada item guardado é o conjunto dos **parâmetros**. `preco("café")` e `preco("bolo")` são duas entradas. Se um parâmetro não muda o resultado, tire-o da chave: `key = "#produto"`.

Se o resultado depende de **quem** pede, a pessoa tem que estar na chave. Esquecer isso mostra os dados da Bia para o Rui.

## Local ou dividido

| | Caffeine (local) | Redis (dividido) |
| --- | --- | --- |
| Velocidade | Nanossegundos | Cerca de 1 milissegundo |
| Dois servidores | Cada um com o seu | **O mesmo para os dois** |
| O programa reinicia | Começa vazio | **Continua lá** |
| Mais uma peça para cuidar | Não | Sim |

O código é **igual**. Trocar um pelo outro é trocar a dependência e a configuração. Com o local em vários servidores, um pode responder 500 e o outro 550 até o prazo vencer. Para um cardápio, tudo bem. Para um saldo, não.

## Todos ao mesmo tempo

O item venceu, e nesse instante chegam duzentos pedidos. Os duzentos vão ao banco buscar a mesma coisa. `@Cacheable(sync = true)` deixa **um** ir e faz os outros esperarem.

## O que não guardar

- O que muda a cada pedido
- O que precisa estar certo agora: saldo, estoque na hora de fechar
- Objetos do Hibernate com partes não carregadas: guarde [DTOs](/conceitos/dtos-e-mapstruct)
- O que já é rápido

- [ ] Medi, e esse método é mesmo o lento
- [ ] Há prazo **e** tamanho máximo
- [ ] Todo caminho que muda o dado também esvazia
- [ ] A chave inclui tudo o que muda o resultado
- [ ] Acompanho quantas vezes o cache acerta

> [!nao] Sem Caffeine nem Redis
>
> O Boot usa um mapa simples, **sem prazo e sem limite**. Serve para testar. Em produção, ele cresce até acabar a memória.

> [!atencao] Chamar de dentro da classe
>
> Como toda etiqueta que funciona por [embrulho](/conceitos/aspectos-no-spring), `@Cacheable` é ignorado quando o método é chamado por outro da mesma classe.
