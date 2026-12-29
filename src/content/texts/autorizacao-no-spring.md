> [!definicao]
>
> **Autorizar** é decidir se uma pessoa conhecida **pode** fazer algo. Há dois tipos de pergunta: pelo **papel** (“é gerente?”) e pelo **dono** (“este pedido é seu?”). No Spring, a primeira cabe nas rotas, e as duas cabem em **@PreAuthorize**.

> [!analogia] O crachá do hospital
>
> O crachá de médico abre a ala dos pacientes. O de visitante, não. É o **papel**. Mas estar na ala não dá direito a ler o prontuário de **qualquer** pessoa. Só o médico **daquele** paciente pode. Muitos hospitais param na porta da ala, e lá dentro ninguém pergunta mais nada. É assim que a maior parte dos sistemas vaza: a pessoa estava autorizada a entrar, e leu o que era de outra.

```animacao
cracha-do-hospital-java
```

## A falha mais comum

A Bia abre `/pedidos/41`, que é dela. Troca o número na barra de endereço para 42, que é do Rui. Se o sistema só conferiu que ela **entrou**, ela lê o pedido dele. É o primeiro lugar da lista da OWASP há anos, e o nome técnico é *broken access control*.

```java src/main/java/cantina/Pedidos.java
package cantina;

import java.util.*;
import org.springframework.security.access.prepost.*;
import org.springframework.stereotype.*;

record Pedido(int id, String dono, String itens) { }

@Repository
class PedidoRepository {
    private final Map<Integer, Pedido> todos = Map.of(
        41, new Pedido(41, "bia", "café"), 42, new Pedido(42, "rui", "bolo de aniversário surpresa"));
    Optional<Pedido> achar(int id) { return Optional.ofNullable(todos.get(id)); }
}

@Service
class Pedidos {
    private final PedidoRepository repo;
    Pedidos(PedidoRepository repo) { this.repo = repo; }

    public Optional<Pedido> semConferir(int id) { return repo.achar(id); }

    @PostAuthorize("returnObject.isEmpty() or returnObject.get().dono() == authentication.name or hasRole('GERENTE')")
    public Optional<Pedido> ver(int id) { return repo.achar(id); }

    @PreAuthorize("hasRole('GERENTE')")
    public String fecharCaixa() { return "caixa fechado"; }
}
```

O `@PreAuthorize` confere **antes** de rodar o método. O `@PostAuthorize`, depois, quando já se sabe de quem é o pedido.

```java src/main/java/cantina/Portas.java
package cantina;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.*;

@RestController
class Portas {
    private final Pedidos pedidos;
    Portas(Pedidos pedidos) { this.pedidos = pedidos; }

    @GetMapping("/errado/{id}") ResponseEntity<Pedido> errado(@PathVariable int id) { return ResponseEntity.of(pedidos.semConferir(id)); }

    @GetMapping("/pedidos/{id}")
    ResponseEntity<Pedido> ver(@PathVariable int id) {
        try {
            return ResponseEntity.of(pedidos.ver(id));
        } catch (AccessDeniedException e) {
            return ResponseEntity.notFound().build();       // para ela, não existe
        }
    }

    @PostMapping("/caixa/fechar") String fechar() { return pedidos.fecharCaixa(); }
}
```

```text saída
bia /errado/42: 200 {"id":42,"dono":"rui","itens":"bolo de aniversário surpresa"}
bia /pedidos/41: 200 {"id":41,"dono":"bia","itens":"café"}
bia /pedidos/42: 404 
bia /pedidos/99: 404 
lia /pedidos/42: 200 {"id":42,"dono":"rui","itens":"bolo de aniversário surpresa"}
bia -X POST /caixa/fechar: 403
lia -X POST /caixa/fechar: 200 caixa fechado
```

A primeira linha é a falha: o Rui perdeu a surpresa. Na terceira, a mesma tentativa, com a conferência.

## Por que 404 e não 403?

O pedido 42, que é do Rui, e o 99, que não existe, deram a **mesma** resposta. Um 403 no primeiro contaria à Bia que o 42 existe. Para números em sequência, isso já diz quantos pedidos o sistema tem.

## Conferir na consulta

Melhor que buscar e depois conferir é **não encontrar** o que não é da pessoa:

```java
Optional<Pedido> findByIdAndDono(int id, String dono);
```

Quem esquecer do dono nem consegue chamar o método. Para listas, é a única forma que funciona: filtrar depois quebra a paginação.

## Papel ou permissão?

`hasRole('GERENTE')` amarra o código ao **cargo**. Amanhã existe um “supervisor”, e você caça trinta lugares. Prefira a **ação**:

```java
@PreAuthorize("hasAuthority('caixa:fechar')")
```

Em um lugar só, você diz quais ações cada cargo tem. Tecnicamente, um papel é uma permissão com `ROLE_` na frente: `hasRole('X')` é o mesmo que `hasAuthority('ROLE_X')`.

## Onde pôr

| Lugar | Protege |
| --- | --- |
| Rotas, no `SecurityFilterChain` | A porta: áreas inteiras |
| Serviço, com `@PreAuthorize` | A ação, venha de onde vier |
| Consulta ao banco | O dono de cada linha |

Use os três. O serviço também é chamado por tarefas, filas e GraphQL, que não passam pela sua rota.

- [ ] `@EnableMethodSecurity` está ligado, ou as etiquetas são ignoradas
- [ ] Todo endereço com `{id}` confere o dono
- [ ] Há um teste em que a Bia tenta abrir o que é do Rui
- [ ] As regras falam de ações, e não de cargos

> [!nao] Uma regra com nome
>
> Quando a frase entre aspas ficar longa, mova para um bean e chame `@PreAuthorize("@regras.podeVer(#id)")`. Ela passa a ser testável como qualquer classe.

> [!atencao] Esconder o botão
>
> A tela sem o botão “apagar” não impede ninguém de enviar o pedido por fora. A tela é cortesia. Quem decide é o servidor.
