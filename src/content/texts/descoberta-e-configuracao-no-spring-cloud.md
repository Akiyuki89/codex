> [!definicao]
>
> **Descoberta de serviços** é encontrar pelo **nome** onde um serviço está rodando agora. **Configuração centralizada** é cada serviço buscar as suas definições em um lugar comum, em vez de levá-las dentro do pacote.

> [!analogia] A lista de ramais
>
> A empresa mudou de andar. O ramal 214 agora é da limpeza. Quem tinha o número anotado liga errado por semanas. Quem liga para a **telefonista** e diz “me passe o estoque” nem percebeu a mudança. Ela também sabe que o estoque tem três pessoas e que uma foi almoçar. Mas só funciona se cada um **avisar** quando muda de mesa, e se a telefonista não faltar.

```animacao
lista-de-ramais-java
```

## Pelo nome

O **Eureka** é uma telefonista em Java. É um programa com uma anotação:

```java
@SpringBootApplication
@EnableEurekaServer
public class Telefonista { ... }
```

Cada serviço, ao abrir, diz o nome e o endereço, e repete “ainda estou aqui” de tempos em tempos. Quem chama usa o **nome** no lugar da máquina:

```java
@Bean
@LoadBalanced
RestClient.Builder clientes() { return RestClient.builder(); }
```

```java
String resposta = cliente.get().uri("http://estoque/quem").retrieve().body(String.class);
```

`estoque` não existe em DNS nenhum. A biblioteca troca pelo endereço de uma das cópias, uma de cada vez.

Abrimos a telefonista, duas cópias do estoque e um serviço de pedidos que pergunta quatro vezes:

```text saída
duas cópias:
  estoque na porta 9101: 2 vezes
  estoque na porta 9102: 2 vezes
uma foi embora:
  estoque na porta 9102: 4 vezes
```

Ninguém escreveu `9101` nem `9102` no serviço de pedidos.

## Pelo Kubernetes, ou pelo DNS

No Kubernetes, um *Service* já dá um nome fixo (`http://estoque`) e reparte as chamadas. Não precisa do Eureka. Em poucas máquinas, um DNS interno ou um proxy com a lista dos endereços também resolve.

| Onde você roda | Use |
| --- | --- |
| Kubernetes | O *Service* dele |
| Nuvem, com contêineres gerenciados | O que ela oferece |
| Máquinas suas, muitas cópias que mudam | Eureka ou Consul |
| Três serviços que não mudam de lugar | Uma variável com o endereço |

## A configuração

Com vinte serviços, mudar o endereço do banco em vinte arquivos é pedir engano. Um **Config Server** entrega as definições a cada um, lidas de um repositório Git:

```yaml definicoes/application.yml
cantina:
  moeda: BRL
```

```yaml definicoes/pedidos.yml
cantina:
  taxa-de-entrega: 700
```

```yaml definicoes/pedidos-prod.yml
cantina:
  taxa-de-entrega: 900
```

```text saída
estoque/default: cantina.moeda:BRL
pedidos/default: cantina.taxa-de-entrega:700 cantina.moeda:BRL
pedidos/prod: cantina.taxa-de-entrega:900 cantina.moeda:BRL
```

O arquivo comum vale para todos. O de cada serviço acrescenta, e o do ambiente ganha dos dois. O serviço só precisa saber onde perguntar:

```yaml
spring:
  application.name: pedidos
  config.import: configserver:http://definicoes:8888
```

Com o Git por trás, cada mudança tem autor, data e volta.

## Cuidados

- **Segredos não vão para esse Git.** Use um [cofre](/conceitos/segredos-fora-do-projeto-no-spring)
- **Se ele estiver fora do ar**, ninguém novo consegue abrir. Tenha duas cópias, ou prefira variáveis de ambiente
- **Mudar sem reiniciar** é possível, e é perigoso: metade das cópias com um valor, metade com outro. Reiniciar uma por vez é mais previsível

- [ ] Nenhum endereço de máquina está no código
- [ ] Verifiquei se a plataforma já faz descoberta
- [ ] A mesma versão do pacote roda em todos os ambientes
- [ ] Toda mudança de configuração deixa rastro

> [!nao] Alguns segundos de atraso
>
> Quando uma cópia cai de repente, a lista ainda a mostra por um tempo. Quem chama precisa de tempo limite e de uma nova tentativa, com [Resilience4j](/conceitos/resilience4j).

> [!atencao] Tudo isso para dois serviços
>
> Telefonista, definições, gateway: são três programas a mais para cuidar, atualizar e vigiar. Com poucos serviços, duas variáveis de ambiente fazem o mesmo.
