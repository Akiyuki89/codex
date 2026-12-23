## Por que usar cache

Quando você consulta uma API externa ou um banco lento (como em consultas complexas em SQL), não quer recalcular tudo toda hora. O Redis entra como uma “memória de curto prazo” super-rápida.

```fluxo
Aplicação
Redis
API ou banco
```

## Cache com TTL

Exemplo: buscar os dados de clima de uma API que só muda a cada 5 minutos.

```redis
SET weather:sp '{"temp":27,"status":"ensolarado"}' EX 300
GET weather:sp
```

O TTL garante que, depois de 300 segundos, o dado expira. Na próxima consulta, a aplicação busca o valor de novo.

## Estratégias de cache

### 1. Write-through

Quando você grava no banco, grava também no cache.

- **Prós:** cache sempre sincronizado.
- **Contras:** latência extra na escrita.

### 2. Read-through

A aplicação fala só com a camada de cache. Se o dado não estiver no Redis, essa camada busca na origem, salva e retorna.

- **Prós:** transparente para o cliente.
- **Contras:** precisa de uma biblioteca ou camada extra.

### 3. Cache-aside (Lazy Loading)

A aplicação consulta o Redis primeiro. Se não achar, busca no banco, grava no Redis e devolve.

- **Prós:** simples e muito usado.
- **Contras:** pode ter um cache miss inicial.

---

> [!sim] Na prática
>
> **Cache-aside** é a estratégia mais comum em APIs.
