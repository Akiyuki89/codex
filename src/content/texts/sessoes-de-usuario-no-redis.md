## Por que guardar sessões no Redis

Frameworks web adoram o Redis para guardar sessões de autenticação, porque ele é rápido, expira os dados sozinho e escala fácil.

```fluxo
Login
Chave no Redis
Requisição com a sessão
Acesso liberado
```

## Armazenando tokens JWT e sessões

Você pode salvar um JWT validado ou até o ID da sessão:

```redis
SET session:abc123 '{"user":"123","role":"admin"}' EX 3600
```

O TTL cuida da expiração automática.

## Integração com frameworks

- **Express (Node.js):** usa `connect-redis` com `express-session`.
- **Django (Python):** usa o plugin `django-redis` para cache e sessão.
- **Laravel (PHP):** tem suporte nativo. O `config/session.php` aponta para o Redis.

> [!sim] Padrão de mercado
>
> O login gera uma chave no Redis. Cada requisição checa se a chave existe e não expirou.
