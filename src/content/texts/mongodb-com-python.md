> [!definicao]
>
> O **PyMongo** é o driver oficial do MongoDB para Python. Uma ficha do banco vira um **dicionário**, e o contrário também.

> [!analogia] Caderno e fichário
>
> O dicionário do Python já parece uma ficha: nome de um lado, valor do outro. É como passar uma folha do caderno para o fichário. O **furo já está** no lugar certo.

```animacao
caderno-e-fichario-mongodb
```

## Instalar

```bash instalar
pip install pymongo
```

## Usar

```py livros.py
import os
from datetime import datetime, timezone
from pymongo import ASCENDING, MongoClient
from pymongo.errors import DuplicateKeyError

with MongoClient(os.environ["MONGODB_URI"]) as cliente:
    livros = cliente.get_default_database()["livros"]
    livros.create_index([("titulo", ASCENDING)], unique=True)

    livros.insert_many([
        {"titulo": "O Mar", "paginas": 180, "temas": ["mar", "amor"], "criado": datetime.now(timezone.utc)},
        {"titulo": "A Ilha", "paginas": 320, "temas": ["mar"]},
    ])

    for livro in livros.find({"temas": "mar"}, {"_id": 0, "titulo": 1}).sort("titulo"):
        print(livro)

    r = livros.update_one({"titulo": "O Mar"}, {"$inc": {"paginas": 5}})
    print("mudou:", r.modified_count)

    try:
        livros.insert_one({"titulo": "O Mar"})
    except DuplicateKeyError as erro:
        print("repetido:", erro.details["keyValue"])

    total = list(livros.aggregate([{"$group": {"_id": None, "paginas": {"$sum": "$paginas"}}}]))
    print("páginas:", total[0]["paginas"])
```

```bash
python livros.py
```

```text saída
{'titulo': 'A Ilha'}
{'titulo': 'O Mar'}
mudou: 1
repetido: {'titulo': 'O Mar'}
páginas: 505
```

## Do mongosh para o Python

| mongosh | PyMongo |
| --- | --- |
| `insertOne` | `insert_one` |
| `findOne` | `find_one` |
| `null`, `true` | `None`, `True` |
| `{ $set: ... }` | `{"$set": ...}`, com aspas |
| `ObjectId("...")` | `from bson import ObjectId` |

## Assíncrono, para FastAPI

```py assincrono.py
import asyncio
import os
from pymongo import AsyncMongoClient

async def main():
    async with AsyncMongoClient(os.environ["MONGODB_URI"]) as cliente:
        x = cliente.get_default_database()["x"]
        await x.insert_one({"n": 1})
        achados = await asyncio.gather(*(x.find_one({"n": 1}) for _ in range(5)))
        print(len(achados), "buscas ao mesmo tempo")
        async for ficha in x.find({}, {"_id": 0}):
            print(ficha)

asyncio.run(main())
```

```bash
python assincrono.py
```

```text saída
5 buscas ao mesmo tempo
{'n': 1}
```

O **Motor**, que fazia esse papel, foi aposentado em favor do `AsyncMongoClient`.

## Datas

O PyMongo devolve datas **sem fuso**, em UTC. Para receber com fuso, crie o cliente com `tz_aware=True`. E grave sempre com `timezone.utc`: `datetime.now()` puro guarda a sua hora local como se fosse UTC.

> [!nao] Criar o cliente em cada função
>
> Vale a mesma regra do Node.js: um `MongoClient` para o programa inteiro. E, com servidores que criam **processos filhos**, como o Gunicorn, crie o cliente **depois** da divisão, um por processo.

> [!atencao] Quer esquemas?
>
> O **Pydantic** valida os dicionários na entrada e na saída. O **Beanie** e o **MongoEngine** são camadas parecidas com o Mongoose.
