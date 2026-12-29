> [!definicao]
>
> O **DevTools** observa as classes compiladas e **reinicia** o programa quando elas mudam. O **suporte a Docker Compose** lê o seu `compose.yaml` e sobe os serviços, como o banco, junto com o programa. Os dois são ajudas para **desenvolver**.

> [!analogia] A parada nos boxes
>
> O carro de corrida entra nos boxes, troca os pneus em dois segundos e volta. O motor **não esfriou**, o piloto não desceu, o banco não foi desmontado. Só saiu o que gasta. Fechar o programa e abrir de novo é levar o carro para a oficina e montar tudo outra vez. O DevTools é a equipe dos boxes: guarda o que não mudou e troca só o seu código.

```animacao
parada-nos-boxes-java
```

## DevTools

No `pom.xml`:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-devtools</artifactId>
    <scope>runtime</scope>
    <optional>true</optional>
</dependency>
```

Vamos ver. Um endereço que responde “bom dia”:

```java src/main/java/cantina/Ola.java
package cantina;

import org.springframework.web.bind.annotation.*;

@RestController
class Ola {
    @GetMapping("/")
    String ola() { return "bom dia"; }
}
```

Com o programa aberto, mudamos o texto para “boa tarde” e compilamos. Não o fechamos em nenhum momento:

```text saída
bom dia
boa tarde
```

E o tempo que ele levou em cada partida:

```text saída
abriu em 1.286 s
abriu em 0.202 s
```

O truque: as bibliotecas ficam em um [carregador de classes](/conceitos/carregamento-de-classes-em-java) que **não** é jogado fora. As suas ficam em outro, pequeno, que é trocado.

O gatilho é a **compilação**, e não o salvar. No VS Code e no Eclipse, salvar já compila. No IntelliJ, use *Build Project*, ou ligue a compilação automática.

## O que mais ele muda

Ele desliga caches, como o de páginas HTML, para você ver a mudança na hora. Também deixa o log da web um pouco mais falante. Por isso o comportamento pode diferir um pouco da produção.

Ele **se desliga sozinho** quando o programa é aberto com `java -jar`. Mesmo assim, deixe como `optional`, para não ir junto no pacote de quem depender do seu projeto.

## O banco junto

Com a dependência `spring-boot-docker-compose` e este arquivo na raiz:

```yaml
services:
  banco:
    image: postgres:17-alpine
    environment:
      POSTGRES_DB: cantina
      POSTGRES_USER: lia
      POSTGRES_PASSWORD: so-na-minha-maquina
    ports:
      - "5432"
```

você roda `./mvnw spring-boot:run`, e acontece isto:

**O que ele faz por você**

```fluxo
acha o compose.yaml -> docker compose up -> espera o banco responder -> lê porta, usuário e senha -> configura a conexão -> abre o programa
```

Repare no que **não** existe: nenhuma linha de `spring.datasource.url`. Ele olha a imagem, vê que é um PostgreSQL e pega os dados dali. A porta `"5432"` sem o par deixa o Docker escolher uma livre, e dois projetos não brigam.

Ao fechar o programa, os serviços param. Os dados ficam no contêiner até você rodar `docker compose down`.

## Compose ou Testcontainers?

| | Docker Compose | Testcontainers |
| --- | --- | --- |
| Para | Trabalhar no dia a dia | Testes |
| Os dados ficam | Sim | Não, cada teste começa do zero |
| Onde se descreve | `compose.yaml` | Código Java |

Muitos projetos usam os dois.

- [ ] DevTools está como `optional`
- [ ] O `compose.yaml` está no repositório, só com senhas locais
- [ ] Quem chega no time roda **um** comando e tem tudo

> [!nao] Ainda mais rápido
>
> O próprio depurador das IDEs troca o miolo de um método sem reiniciar nada. Para mudanças pequenas, é imediato. Quando muda a assinatura, aí o DevTools resolve.

> [!atencao] Guardar dados em memória
>
> A cada reinício, listas e mapas no código **voltam ao começo**. Se você cadastrou dez produtos em um `HashMap`, eles somem. Para isso serve o banco.
