> [!definicao]
>
> Um **DTO** (*Data Transfer Object*) é um objeto feito só para **viajar**: entra em um pedido ou sai em uma resposta. O **MapStruct** é uma ferramenta que escreve, durante a compilação, o código que copia os dados de um objeto para o outro.

> [!analogia] A foto 3x4
>
> Para fazer o crachá, a empresa pede uma **foto 3x4**, e não a pessoa inteira, com a carteira, o diário e a lista de remédios. A foto tem só o que o crachá precisa. Se amanhã você cortar o cabelo, a foto continua servindo. Devolver a entidade do banco em uma API é mandar a pessoa inteira pelo correio, com tudo que estiver nos bolsos.

```animacao
foto-tres-por-quatro-java
```

## O que escapa

```java src/main/java/cantina/Cliente.java
package cantina;

public class Cliente {
    private Long id;
    private String nome;
    private String email;
    private String senhaCifrada;
    private String anotacaoInterna;

    public Cliente(Long id, String nome, String email, String senhaCifrada, String anotacaoInterna) {
        this.id = id; this.nome = nome; this.email = email;
        this.senhaCifrada = senhaCifrada; this.anotacaoInterna = anotacaoInterna;
    }
    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getEmail() { return email; }
    public String getSenhaCifrada() { return senhaCifrada; }
    public String getAnotacaoInterna() { return anotacaoInterna; }
}
```

Se um controlador devolver esse objeto, o JSON leva **tudo**, inclusive a senha cifrada e a anotação. E um campo novo no banco aparece na API no mesmo dia, sem ninguém decidir.

## A foto

```java src/main/java/cantina/ClienteResposta.java
package cantina;

public record ClienteResposta(Long codigo, String nome) { }
```

Com poucos campos, converta à mão. É claro, e o compilador ajuda:

```java
static ClienteResposta de(Cliente c) {
    return new ClienteResposta(c.getId(), c.getNome());
}
```

## Quando são muitos

Com trinta classes de quinze campos, a cópia vira um trabalho chato, e trabalho chato gera erro. Aí entra o MapStruct. Você escreve só a **interface**:

```java src/main/java/cantina/ClienteMapper.java
package cantina;

import org.mapstruct.*;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface ClienteMapper {

    @Mapping(target = "codigo", source = "id")
    ClienteResposta paraResposta(Cliente cliente);
}
```

O `nome` é igual dos dois lados, e ele copia sozinho. `codigo` e `id` têm nomes diferentes, e você avisa.

```java src/main/java/cantina/ClienteController.java
package cantina;

import org.springframework.web.bind.annotation.*;

@RestController
class ClienteController {
    private final ClienteMapper mapper;
    private final Cliente bia = new Cliente(1L, "Bia", "bia@exemplo.com", "$argon2id$...", "paga atrasado");

    ClienteController(ClienteMapper mapper) { this.mapper = mapper; }

    @GetMapping("/cru")
    Cliente cru() { return bia; }

    @GetMapping("/foto")
    ClienteResposta foto() { return mapper.paraResposta(bia); }
}
```

Rodando com `java src/main/java/cantina/ClienteController.java`:

```text saída
{"id":1,"nome":"Bia","email":"bia@exemplo.com","senhaCifrada":"$argon2id$...","anotacaoInterna":"paga atrasado"}
{"codigo":1,"nome":"Bia"}
```

O primeiro endereço contou à internet que a Bia paga atrasado. O segundo, não.

## O que ele escreveu

O MapStruct não usa truque nenhum na hora de rodar. Ele gerou uma classe comum, que você pode abrir e ler:

```text saída
    public ClienteResposta paraResposta(Cliente cliente) {
        if ( cliente == null ) {
            return null;
        }

        Long codigo = null;
        String nome = null;

        codigo = cliente.getId();
        nome = cliente.getNome();

        ClienteResposta clienteResposta = new ClienteResposta( codigo, nome );

        return clienteResposta;
    }
```

## O campo esquecido

Alguém acrescentou `telefone` à resposta e não avisou o conversor. O padrão do MapStruct é só um **aviso**, e o campo sairia `null` para sempre. Com `ReportingPolicy.ERROR`, a compilação para:

```text saída
ClienteMapper.java:9: error: Unmapped target property: "telefone".
```

## Vale a pena?

| | À mão | MapStruct |
| --- | --- | --- |
| Poucas classes | **Melhor** | Exagero |
| Muitas classes parecidas | Cansativo | **Melhor** |
| Conversão com regra | **Clara** | Fica escondida em anotações |
| Dependência a mais | Não | Sim |

- [ ] Nenhuma entidade do banco sai pela API
- [ ] O DTO de entrada é diferente do de saída
- [ ] Campo sem par é erro, e não aviso
- [ ] Regras de negócio não moram no conversor

> [!nao] Bibliotecas que copiam por reflexão
>
> ModelMapper e parecidas descobrem os campos **enquanto** o programa roda. O erro só aparece em produção, e a cópia é mais lenta. Prefira o que acusa ao compilar.

> [!atencao] Um DTO para tudo
>
> Usar o mesmo record para criar, alterar e responder parece econômico. Logo ele tem dez campos, e metade é `null` dependendo do caso. Três records pequenos são mais fáceis de entender.
