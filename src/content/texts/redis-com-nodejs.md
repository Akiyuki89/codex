No ecossistema Node.js, assíncrono por natureza, o Redis é uma escolha natural devido à sua baixa latência.

## Os dois clientes

### `redis` (node-redis)

É o cliente oficial e o mais antigo para Node.js. As versões modernas (v4 em diante) são baseadas em Promises e `async/await`, o que o torna muito mais ergonômico e poderoso do que as antigas, baseadas em callbacks.

### `ioredis`

É um cliente robusto e de alta performance, muito popular na comunidade. Oferece uma API intuitiva baseada em Promises e um conjunto rico de funcionalidades, incluindo suporte nativo a Redis Cluster, Sentinel e pipelines, muitas vezes com uma configuração mais simples.

---

> [!atencao] Projeto novo?
>
> O próprio `ioredis` recomenda o `node-redis` para projetos novos. Ele continua estável, mas a manutenção é feita conforme a disponibilidade da equipe.

## Exemplo com ioredis

Instale com `npm install ioredis`.

```js
import IORedis from 'ioredis';

// Conecta ao Redis. Por padrão, ele procura em localhost:6379
const redis = new IORedis();

async function main() {
  try {
    // Define uma chave com um valor e um tempo de expiração (TTL) de 60 segundos
    await redis.set('user:1:session', 'some-session-token', 'EX', 60);

    // Busca o valor da chave
    const session = await redis.get('user:1:session');
    console.log(`Sessão do usuário 1: ${session}`);

    // Incrementa um contador
    await redis.incr('page_views');
    const views = await redis.get('page_views');
    console.log(`Total de visualizações: ${views}`);
  } catch (error) {
    console.error('Falha ao comunicar com o Redis', error);
  } finally {
    // Fecha a conexão
    await redis.quit();
  }
}

main();
```

Na primeira execução, a saída é:

```text
Sessão do usuário 1: some-session-token
Total de visualizações: 1
```
