No mundo Java, existem vários clientes, mas dois se destacam pela abordagem e pelas funcionalidades.

## Os dois clientes

### Lettuce

É um cliente de alta performance, escalável e thread-safe. Seu grande diferencial é a API assíncrona e reativa (baseada no Project Reactor), construída sobre o Netty.

É uma excelente escolha para aplicações que precisam de máximo desempenho e não podem ter threads bloqueadas.

### Redisson

Vai além de um simples cliente. Ele implementa muitas das estruturas de dados do Java (`Map`, `List`, `Set`, `Lock`, `Semaphore`) de forma distribuída, sobre o Redis.

Isso permite que desenvolvedores Java usem conceitos familiares para trabalhar com dados distribuídos, simplificando drasticamente o desenvolvimento de aplicações concorrentes e em cluster.

## Exemplo com Redisson

O Redisson oferece uma abstração de alto nível: o código usa um `Map`, e os dados ficam no Redis.

```java RedissonExample.java
import org.redisson.Redisson;
import org.redisson.api.RMap;
import org.redisson.api.RedissonClient;
import org.redisson.config.Config;

public class RedissonExample {
    public static void main(String[] args) {
        Config config = new Config();
        config.useSingleServer().setAddress("redis://127.0.0.1:6379");
        RedissonClient redisson = Redisson.create(config);

        // Usa a interface Map do Java, mas os dados estão no Redis!
        RMap<String, String> userSession = redisson.getMap("user:2:session");
        userSession.put("sessionId", "xyz-987");
        userSession.put("lastLogin", "2025-10-26T10:00:00Z");

        System.out.println("Session ID: " + userSession.get("sessionId"));

        // Fecha a conexão
        redisson.shutdown();
    }
}
```

```text pom.xml
<dependency>
    <groupId>org.redisson</groupId>
    <artifactId>redisson</artifactId>
    <version>4.9.0</version>
</dependency>
```
