> [!definicao]
>
> No MongoDB, o desenho das fichas parte das **perguntas** que o sistema faz: o que cada tela lê, o que ela grava e quantas vezes por dia.

> [!analogia] Arrumar a cozinha
>
> O café, o filtro e a xícara ficam **no mesmo armário**, porque você usa os três toda manhã. A forma de panetone vai lá em cima. Ninguém arruma a cozinha por tipo de material. Arruma por uso.

```animacao
arrumar-a-cozinha-mongodb
```

## A folha de perguntas

Antes de escrever uma ficha, preencha isto. Exemplo de um site de receitas:

| Tela | Lê | Filtro e ordem | Vezes por dia |
| --- | --- | --- | --- |
| Capa | Título, foto e nota de 20 receitas | Mais novas | 50.000 |
| Receita | Tudo, com os passos e o nome do autor | Pelo endereço | 80.000 |
| Perfil | Receitas de uma pessoa | Autor, mais novas | 3.000 |
| Dar nota | Grava uma nota | Pelo endereço | 900 |

Só de olhar, três decisões aparecem:

1. **Passos dentro da receita.** A tela sempre lê os dois juntos.
2. **Nome do autor copiado na receita.** São 80 mil leituras por dia contra quase nenhuma troca de nome.
3. **Média da nota pronta na ficha.** Calcular 50 mil vezes por dia o que muda 900 vezes é desperdício.

## A ficha que sai daí

```js mongosh
db.receitas.insertOne({
  _id: "bolo-de-cenoura",
  titulo: "Bolo de cenoura",
  foto: "/fotos/bolo.jpg",
  autor: { _id: 7, nome: "Bia" },
  ingredientes: ["3 cenouras", "2 xícaras de farinha"],
  passos: ["Bater no liquidificador", "Assar por 40 minutos"],
  nota: { media: 4.6, votos: 312 },
  criadaEm: new Date("2026-03-02")
}).acknowledged
db.receitas.find({}, { titulo: 1, foto: 1, "nota.media": 1 }).sort({ criadaEm: -1 }).limit(20)
```

O resultado:

```text resposta
[
  {
    _id: 'bolo-de-cenoura',
    titulo: 'Bolo de cenoura',
    foto: '/fotos/bolo.jpg',
    nota: { media: 4.6 }
  }
]
```

A capa inteira saiu de uma busca, sem juntar nada.

## E os índices

A mesma folha entrega os índices: `{ criadaEm: -1 }` para a capa e `{ "autor._id": 1, criadaEm: -1 }` para o perfil.

## O caminho

**Da tela à ficha**

```fluxo
Liste as telas e as tarefas
Anote o que cada uma lê e grava, e quantas vezes
Marque as três mais importantes
Desenhe a ficha que atende essas três com uma leitura
Confira se as outras ficam aceitáveis
Crie os índices e meça com dados de tamanho real
```

> [!nao] Começar pelo diagrama de entidades
>
> Ele diz o que **existe**, e não como é usado. Copiado direto, vira uma coleção por entidade e muita junção.

> [!atencao] Frequência não é tudo
>
> O relatório do dono roda uma vez por dia, mas, se travar o banco por dez minutos, todo mundo sente. Anote também **quanto** cada tela pode demorar.
