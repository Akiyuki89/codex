> [!definicao]
>
> O arquivo **application.yml** (ou `application.properties`) guarda os **valores** que o programa usa: porta, endereço do banco, limites. Um **perfil** é um conjunto de valores com nome, como `dev` ou `prod`, que você liga ao abrir.

> [!analogia] O uniforme de treino e o de jogo
>
> O jogador é o **mesmo**. No treino, colete velho e bola murcha. No jogo, uniforme oficial. Ninguém troca de jogador para trocar de roupa. No vestiário, há um cabide com o que vale sempre, a chuteira, e dois cabides com etiqueta: *treino* e *jogo*. Você pega o da chuteira **e** o do dia. O que estiver no cabide do dia cobre o comum.

```animacao
uniforme-do-dia-java
```

## O que vale sempre, e o que muda

```yaml src/main/resources/application.yml
server:
  port: 8080
cantina:
  nome: Cantina da Lia
  aviso: valor comum
```

```yaml src/main/resources/application-dev.yml
cantina:
  aviso: ambiente de treino, pode quebrar
```

```yaml src/main/resources/application-prod.yml
cantina:
  aviso: valendo!
```

O nome depois do traço é o do perfil. No **YAML**, os espaços do começo dizem o que está dentro do quê. O formato antigo, `cantina.nome=...`, faz o mesmo em uma linha.

```java src/main/java/cantina/Placa.java
package cantina;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

@RestController
class Placa {
    private final String nome;
    private final String aviso;

    Placa(@Value("${cantina.nome}") String nome, @Value("${cantina.aviso}") String aviso) {
        this.nome = nome;
        this.aviso = aviso;
    }

    @GetMapping("/")
    String ler() { return nome + ": " + aviso; }
}
```

## Trocar de roupa

O mesmo programa, aberto de quatro jeitos:

```bash
java -jar cantina.jar
java -jar cantina.jar --spring.profiles.active=dev
SPRING_PROFILES_ACTIVE=prod java -jar cantina.jar
SPRING_PROFILES_ACTIVE=prod CANTINA_AVISO="fechado hoje" java -jar cantina.jar
```

```text saída
Cantina da Lia: valor comum
Cantina da Lia: ambiente de treino, pode quebrar
Cantina da Lia: valendo!
Cantina da Lia: fechado hoje
```

O nome veio sempre do arquivo comum. O aviso, do mais forte que havia.

## Quem ganha

Do mais fraco para o mais forte:

**Cada um cobre o anterior**

```fluxo
application.yml -> application-perfil.yml -> variável de ambiente -> argumento do comando
```

A variável de ambiente troca o ponto por `_` e fica em maiúsculas: `cantina.aviso` vira `CANTINA_AVISO`. É assim que servidores e contêineres configuram um programa sem abrir o `.jar`.

O log de abertura diz qual perfil está valendo. **Confira** sempre que algo parecer estranho:

```text saída
INFO CantinaApplication : The following 1 profile is active: "prod"
```

## Um bean só em um perfil

```java
@Component
@Profile("dev")
class AvisosDeMentira implements Avisos { ... }
```

Em `dev`, os avisos vão para o log. Em `prod`, outra classe manda de verdade. Use com moderação: quanto mais o código muda entre ambientes, menos o que você testou é o que vai rodar.

## Valor padrão

`@Value("${cantina.mesas:10}")` usa 10 se ninguém disser nada. Sem o padrão, a falta do valor **impede o programa de abrir**. Muitas vezes, é o que você quer: melhor não abrir do que abrir errado.

- [ ] O mesmo `.jar` serve para todos os ambientes
- [ ] Perfis são poucos: `dev`, `prod`, talvez `test`
- [ ] Nenhuma senha nesses arquivos
- [ ] Sei dizer de onde veio cada valor

> [!nao] Um arquivo ao lado do jar
>
> Um `application.yml` na mesma pasta do `.jar` ganha do que está dentro dele. É útil em servidores sem contêiner.

> [!atencao] Um if com o nome do perfil
>
> `if (perfil.equals("prod"))` espalhado pelo código cria caminhos que ninguém testa. Crie uma opção com nome do que ela **faz**, como `cantina.cobrar-de-verdade`, e mude o valor em cada perfil.
