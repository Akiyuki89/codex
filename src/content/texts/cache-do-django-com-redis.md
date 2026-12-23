## O cache do Django

O Django, um popular framework web em Python, vem com um framework de cache genérico que suporta vários backends: em memória, sistema de arquivos e banco de dados. A biblioteca `django-redis` permite usar o Redis como backend de forma transparente.

> [!atencao] Já existe um backend nativo
>
> Desde a versão 4.0, o próprio Django traz o `django.core.cache.backends.redis.RedisCache`. O `django-redis` continua útil pelos recursos a mais.

## Configuração

Instale o `django-redis` e configure o backend de cache no `settings.py`:

```py settings.py
CACHES = {
    "default": {
        "BACKEND": "django_redis.cache.RedisCache",
        "LOCATION": "redis://127.0.0.1:6379/1",  # /1 seleciona o DB 1 do Redis
        "OPTIONS": {
            "CLIENT_CLASS": "django_redis.client.DefaultClient",
        }
    }
}
```

## Uso

Depois de configurar, você pode usar a API de cache padrão do Django em qualquer lugar do código, para armazenar resultados de views, fragmentos de templates ou cálculos complexos.

```py views.py
from django.core.cache import cache
from django.shortcuts import render

from .models import Product


def product_list_view(request):
    # Tenta buscar a lista de produtos do cache
    products = cache.get('all_products')

    if products is None:
        # Se não estiver no cache, busca no banco
        print("Cache miss. Buscando do banco de dados...")
        products = list(Product.objects.all())
        # Salva no cache por 15 minutos
        cache.set('all_products', products, timeout=900)

    return render(request, 'products.html', {'products': products})
```

O teste usa `is None` porque uma lista vazia também é um resultado válido e deve sair do cache.
