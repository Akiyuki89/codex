> [!definicao]
>
> O **Actuator** é a parte do Spring Boot que abre endereços para **cuidar** do programa: saúde, métricas, níveis de log. Quem os visita são máquinas, como o Kubernetes, e a equipe. Clientes, nunca.

> [!analogia] O jogador no banco de reservas
>
> O técnico faz duas perguntas diferentes. “Ele está **bem**?” Se desmaiou, chamem o médico. “Ele está **pronto** para entrar?” Ainda está calçando a chuteira: espere, e não o mande a campo. Quem confunde as duas chama a ambulância para um jogador que só estava amarrando o cadarço. E, se a **bola** furou, não adianta trocar os onze jogadores.

```animacao
jogador-no-banco-java
```

## Está bem?

Com o starter `actuator` no projeto:

```yaml src/main/resources/application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/cantina
    username: lia
    password: ${BANCO_SENHA}
management:
  endpoint.health:
    probes.enabled: true
    show-details: always      # só para o exemplo; o padrão é não mostrar
```

```text saída
{"components":{"db":{"details":{"database":"PostgreSQL","validationQuery":"isValid()"},"status":"UP"},
  "forno":{"details":{"graus":220},"status":"UP"},
  "livenessState":{"status":"UP"},
  "ping":{"status":"UP"},
  "readinessState":{"status":"UP"},
```

O Actuator achou o banco sozinho e fez uma consulta para conferir. O `forno` é nosso:

```java
@Component
class Forno implements HealthIndicator {
    int graus = 220;

    @Override
    public Health health() {
        var h = graus > 180 ? Health.up() : Health.down();
        return h.withDetail("graus", graus).build();
    }
}
```

## Vivo e pronto

São dois endereços:

| Endereço | Pergunta | Se a resposta for não |
| --- | --- | --- |
| `/actuator/health/liveness` | O programa travou? | A plataforma o **mata** e abre outro |
| `/actuator/health/readiness` | Pode receber gente? | A plataforma **desvia** as pessoas |

O forno esfriou. Depois, avisamos que o programa vai fazer uma pausa:

```text saída
normal    : geral 200, vivo 200, pronto 200
forno frio: geral 503, vivo 200, pronto 200
em pausa  : geral 503, vivo 200, pronto 503
```

O geral virou 503 com o forno frio, e o **vivo** continuou 200. É de propósito.

> Nunca ponha o banco no **vivo**. Se ele cair, a plataforma mata as suas dez cópias, que voltam, não acham o banco e são mortas de novo. Uma queda de um minuto vira meia hora.

A bola furou. Trocar os jogadores não conserta.

E no **pronto**, entra o banco? Só se, sem ele, o serviço não servir para **nada**. E lembre: se todas as cópias disserem “não estou pronta” ao mesmo tempo, não sobra ninguém para mostrar nem uma mensagem de desculpas.

## Mudar o nível do log no ar

```text saída
antes:  0 linhas
depois: 1 linha
```

Sem publicar nem reiniciar. Quando terminar de investigar, volte com `null`.

## O que fica aberto

Por padrão, pela web, **só** a saúde. Os outros precisam ser ligados um por um, e alguns são perigosos:

| Endereço | Mostra | Risco |
| --- | --- | --- |
| `health` | Bem ou mal | Baixo, sem os detalhes |
| `prometheus` | Números | Conta o seu movimento |
| `loggers` | E muda níveis | Alguém enche o seu disco |
| `env`, `configprops` | Configuração | Pode revelar segredos |
| `heapdump` | A memória **inteira** | Senhas e dados de clientes |

```text saída
health: 200
env: 404
heapdump: 404
```

`exposure.include: "*"` abre todos. É um dos descuidos mais procurados por quem ataca sistemas em Java. O caminho seguro é outra porta, que só a rede de dentro alcança:

```yaml
management:
  server.port: 9090
  endpoints.web.exposure.include: health,prometheus
```

- [ ] Só está exposto o que alguém usa
- [ ] O Actuator não é alcançado pela internet
- [ ] O “vivo” não depende de banco nem de outro serviço
- [ ] Os detalhes da saúde não aparecem para estranhos

> [!nao] Porta separada, engano possível
>
> Com o Actuator na porta 9090, ele pode responder “vivo” com a 8080 travada. Ligue `management.endpoint.health.probes.add-additional-paths`, e a pergunta passa a ser feita também na porta principal, em `/livez` e `/readyz`.

> [!atencao] A saúde que derruba
>
> Uma verificação que chama outro serviço, sem tempo limite, a cada cinco segundos, em vinte cópias, é um ataque contra ele. Consulte pouco, com limite, e guarde a última resposta.
