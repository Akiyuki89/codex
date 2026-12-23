## O redis-py

O `redis-py` é a biblioteca padrão e a mais utilizada para integrar aplicações Python com o Redis. Sua API é direta e se assemelha muito aos comandos nativos.

## Exemplo com redis-py

Instale com `pip install redis`.

```py
import redis

# Conecta ao Redis. O 'decode_responses=True' converte as respostas de bytes para strings UTF-8
r = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)

try:
    # Define uma chave
    r.set('produto:123:nome', 'Notebook Gamer')

    # Busca o valor
    nome_produto = r.get('produto:123:nome')
    print(f"Nome do Produto: {nome_produto}")

    # Trabalhando com Hashes (objetos)
    r.hset('user:100', mapping={
        'name': 'Ana Silva',
        'email': 'ana.silva@example.com',
        'plan': 'premium'
    })

    # Busca todos os campos do hash
    user_data = r.hgetall('user:100')
    print(f"Dados do Usuário: {user_data}")

except redis.exceptions.ConnectionError as e:
    print(f"Não foi possível conectar ao Redis: {e}")
```

A saída é:

```text
Nome do Produto: Notebook Gamer
Dados do Usuário: {'name': 'Ana Silva', 'email': 'ana.silva@example.com', 'plan': 'premium'}
```
