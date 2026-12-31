> [!definicao]
>
> As **etapas** (*stages*) são os passos do plano. Cada uma recebe fichas da anterior e passa adiante.

> [!analogia] Placas do caminho
>
> O GPS diz o que você fez: "andou a cidade inteira", "pegou a avenida", "parou para arrumar as malas". Lendo as placas, dá para ver **onde** o tempo foi embora.

```animacao
placas-do-caminho-mongodb
```

## Provocar cada uma

```js mongosh
db.livros.insertMany(Array.from({ length: 5000 }, (_, i) => ({ _id: i, ano: 1950 + (i % 75), autor: i % 300, paginas: i % 900 }))).acknowledged
db.livros.createIndex({ ano: 1 })
db.livros.createIndex({ autor: 1, ano: 1 })
const etapas = c => {
  const nomes = []
  const andar = p => { if (!p) return; nomes.push(p.stage); andar(p.inputStage); (p.inputStages ?? []).forEach(andar) }
  andar(c.explain().queryPlanner.winningPlan); return nomes.join(" < ")
}
etapas(db.livros.find({ paginas: 100 }))
etapas(db.livros.find({ ano: 1999 }))
etapas(db.livros.find({ autor: 7 }).sort({ ano: 1 }))
etapas(db.livros.find({ autor: 7 }).sort({ paginas: 1 }))
etapas(db.livros.find({ ano: 1999 }, { _id: 0, ano: 1 }))
etapas(db.livros.find({ $or: [{ ano: 1999 }, { autor: 7 }] }))
etapas(db.livros.find({ _id: 7 }))
```

O resultado:

```text resposta
COLLSCAN
FETCH < IXSCAN
FETCH < IXSCAN
SORT < FETCH < IXSCAN
PROJECTION_COVERED < IXSCAN
SUBPLAN < FETCH < OR < IXSCAN < IXSCAN
EXPRESS_IXSCAN
```

## O que cada nome quer dizer

| Etapa | O banco… | E aí? |
| --- | --- | --- |
| `COLLSCAN` | Leu a coleção **inteira** | Ruim em coleção grande |
| `IXSCAN` | Leu um trecho do índice | Bom |
| `FETCH` | Abriu as fichas apontadas | Normal |
| `SORT` | Ordenou na memória | Veja se um índice resolve |
| `PROJECTION_COVERED` | Respondeu só com o índice | Ótimo |
| `PROJECTION_SIMPLE` | Escolheu os campos da resposta | Normal |
| `OR` | Juntou o resultado de vários índices | Bom |
| `SUBPLAN` | Planejou cada lado do `$or` separado | Normal |
| `EXPRESS_IXSCAN` | Atalho para buscas por um valor exato em índice único | Ótimo |
| `LIMIT`, `SKIP` | Cortou ou pulou | `SKIP` grande é lento |

Em versões antigas, a busca por `_id` aparece como `IDHACK`.

## COLLSCAN nem sempre é erro

```ramos
Apareceu COLLSCAN
A coleção é pequena -> Tudo bem
A consulta pede quase todas as fichas -> Tudo bem, o índice só atrapalharia
É uma tela muito usada, com poucas respostas -> Falta um índice
É um relatório mensal -> Talvez possa esperar
```

## SORT e os 100 MB

A ordenação na memória tem um teto de 100 MB. Passando disso, o banco usa o disco e fica bem mais lento, ou dá erro se o uso do disco estiver desligado. Um índice na ordem certa, pela [regra ESR](/conceitos/regra-esr), elimina a etapa.

> [!nao] `IXSCAN` pode ser ruim também
>
> Ler 4 milhões de linhas do índice para devolver 10 ainda é lento. Ver `IXSCAN` não encerra a conversa: confira os [números](/conceitos/explain-no-mongodb).

> [!atencao] Proibir a leitura completa nos testes
>
> O parâmetro `notablescan` faz o banco **recusar** consultas sem índice. Em um ambiente de testes, ele mostra na hora o que ficou para trás. Em produção, não use.
