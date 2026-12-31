> [!definicao]
>
> Este **glossário** reúne os termos que a documentação e os colegas usam sem explicar.

> [!analogia] Legenda do mapa
>
> Ninguém lê a legenda inteira antes de viajar. Você olha o mapa, encontra um símbolo estranho e **vai até ela**. Depois volta para a estrada.

## Dados

| Termo | Em uma linha |
| --- | --- |
| Documento | Uma ficha, com campos e valores |
| Coleção | Um conjunto de fichas |
| Banco | Um conjunto de coleções |
| BSON | O formato em que as fichas são gravadas. É um JSON com mais tipos |
| `_id` | A etiqueta única da ficha |
| ObjectId | A etiqueta que o MongoDB cria sozinho |
| Documento embutido | Uma ficha dentro de outra |
| Referência | Guardar só o `_id` de uma ficha que está em outro lugar |
| Esquema | A forma combinada das fichas |
| Validador | A regra que recusa fichas fora do combinado |
| Coleção limitada (*capped*) | Tamanho fixo. A mais nova empurra a mais velha |
| Série temporal | Coleção feita para medições com hora |
| GridFS | Jeito de guardar arquivos grandes em pedaços |

## Consulta

| Termo | Em uma linha |
| --- | --- |
| Filtro | O que a ficha precisa ter para servir |
| Projeção | Quais campos trazer |
| Cursor | O marcador que entrega o resultado aos poucos |
| Operador | Palavra com `$`, como `$gt` |
| Pipeline | Etapas de agregação, uma depois da outra |
| Estágio | Uma dessas etapas |
| Upsert | Altera se existe, cria se não existe |
| View | Uma consulta com nome, que parece uma coleção |

## Índices

| Termo | Em uma linha |
| --- | --- |
| Índice | Lista em ordem que evita olhar tudo |
| COLLSCAN | Olhou a coleção inteira |
| IXSCAN | Usou um índice |
| FETCH | Foi buscar a ficha depois do índice |
| Consulta coberta | O índice já tinha a resposta |
| ESR | Ordem dos campos: igualdade, ordenação, faixa |
| TTL | Índice que apaga fichas vencidas |
| Multikey | Índice sobre os itens de uma lista |
| Seletividade | O quanto um campo separa poucas fichas |

## Réplica e segurança dos dados

| Termo | Em uma linha |
| --- | --- |
| Replica set | Servidores com os mesmos dados |
| Primário | O que aceita gravações |
| Secundário | O que copia o primário |
| Eleição | A escolha de um novo primário |
| Oplog | A lista das mudanças, que os secundários repetem |
| Atraso (*lag*) | Quanto um secundário está para trás |
| Write concern | Quantos precisam confirmar a gravação |
| Read concern | Que tipo de dado a leitura aceita ver |
| Read preference | De qual servidor ler |
| Rollback | Desfazer o que só o primário caído sabia |
| Transação | Várias mudanças que valem juntas, ou nenhuma |
| Change stream | Avisos das mudanças, na hora |

## Motor

| Termo | Em uma linha |
| --- | --- |
| mongod | O programa do banco |
| WiredTiger | A parte que grava no disco e cuida da memória |
| Journal | Rascunho gravado antes, para o caso de queda |
| Checkpoint | Passar o rascunho a limpo, a cada 60 segundos |
| Working set | O que se usa sempre, e deveria caber na memória |
| Ticket | A vez de trabalhar no motor |
| FCV | O formato de dados liberado. Trava a volta de versão |

## Fragmentação

| Termo | Em uma linha |
| --- | --- |
| Sharding | Dividir a coleção entre vários grupos de servidores |
| Shard | Um desses grupos |
| Shard key | O campo que decide para onde cada ficha vai |
| Chunk | Uma faixa de valores da chave |
| mongos | O porteiro, que sabe onde está cada ficha |
| Config servers | Guardam o mapa |
| Balanceador | Muda faixas de lugar para igualar |
| Scatter-gather | Perguntar a todos, por falta da chave no filtro |

## Ferramentas e nuvem

| Termo | Em uma linha |
| --- | --- |
| mongosh | O terminal do MongoDB |
| Compass | O programa com janelas |
| Driver | A biblioteca da sua linguagem |
| ODM | Biblioteca que põe esquema por cima do driver. O Mongoose é uma |
| Atlas | O MongoDB como serviço |
| MongoDB Search | Busca de texto de verdade, com o Lucene |
| Busca vetorial | Achar por significado |
| Embedding | O significado de um texto, em números |

> [!atencao] Traduza na conversa
>
> "O primário fez rollback" vira "o servidor voltou e desfez três gravações que só ele tinha". Quem consegue dizer assim entendeu.
