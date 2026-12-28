> [!definicao]
>
> O **MongoDB** guarda **documentos**: fichas em formato parecido com JSON. Duas fichas da mesma coleção podem ter campos diferentes. Na DigitalOcean ele vem instalado, com cópia diária e volta a um instante dos últimos sete dias.

> [!analogia] As fichas do consultório
>
> No armazém, o caderno tem as mesmas colunas para todos. No consultório, cada paciente tem uma **ficha**: a de um tem três páginas de alergias, a de outro tem uma linha. Ninguém precisa criar uma coluna “alergia 17” para todos os outros.

```animacao
fichas-do-consultorio-digitalocean
```

## Quando faz sentido

| Faz sentido | Melhor em tabelas |
| --- | --- |
| Catálogo em que cada produto tem atributos próprios | Pedido, pagamento e estoque |
| Conteúdo lido e gravado inteiro | Relatório que cruza várias coisas |
| O programa já usa MongoDB | Projeto novo sem motivo claro |

O [PostgreSQL](/conceitos/postgresql-na-digitalocean) também guarda JSON, em colunas `jsonb`. Muitas vezes ele resolve os dois lados.

## Criar

```hcl mongo.tf
resource "digitalocean_database_cluster" "catalogo" {
  name                 = "quiosque-catalogo"
  engine               = "mongodb"
  version              = "8"
  size                 = "db-s-1vcpu-1gb"
  region               = "nyc3"
  node_count           = 1
  private_network_uuid = digitalocean_vpc.quiosque.id
}
```

| Formato | Nós | Preço, em 27/12/2026 |
| --- | --- | --- |
| Um nó | 1 | A partir de US$ 15 por mês |
| Alta disponibilidade | 3 | Três vezes o preço do nó |

São três porque, no MongoDB, os nós **votam** em quem é o principal. Com dois, um sozinho não teria maioria.

## Usar

```js catalogo.js
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URL, { maxPoolSize: 10 });
await cliente.connect();
const produtos = cliente.db("quiosque").collection("produtos");

await produtos.createIndex({ categoria: 1, preco: 1 });
await produtos.insertOne({
  nome: "Água de coco",
  categoria: "bebida",
  preco: 8,
  atributos: { gelada: true, ml: 400 },
});

const bebidas = await produtos.find({ categoria: "bebida" }).sort({ preco: 1 }).toArray();
```

O endereço de conexão começa com `mongodb+srv://`.

## Limites daqui

- Versões 7.0 e 8.0 para clusters novos.
- Sem o papel de `superuser`, e usuários se criam pelo painel ou pela API, e não pelo `mongosh`.
- JavaScript dentro do servidor (`$where`, `mapReduce`) não roda. Use a *aggregation pipeline*.
- Sem nó de leitura e sem pool gerenciado: limite no programa, com `maxPoolSize`.

> [!sim] Desenhe pela leitura
>
> Guarde junto o que a tela mostra junto. Se toda página de produto exige quatro buscas, o formato do documento está errado.

> [!nao] Coleção sem índice
>
> Funciona com mil documentos e trava com um milhão. Rode `explain()` nas consultas principais e procure por `COLLSCAN`, que quer dizer “li tudo”.

> [!atencao] Disco em 97%
>
> O cluster passa a **só leitura**: não grava nem apaga, então não dá para liberar espaço por dentro. Ponha um alerta em 80% e aumente o disco antes.
