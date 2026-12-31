> [!definicao]
>
> **GeoJSON** é um formato padrão para descrever lugares em JSON: um ponto, um caminho ou uma área. O MongoDB o entende e faz as contas na **superfície da Terra**.

> [!analogia] Alfinete, barbante e cerca
>
> No mapa da parede, um **alfinete** marca a loja. Um **barbante** mostra o caminho do ônibus. Uma **cerca** de barbante, com as pontas amarradas, marca o bairro. São as três formas do GeoJSON.

```animacao
alfinete-e-barbante-mongodb
```

## As três formas

```js mongosh
db.lugares.insertMany([
  { _id: "loja", forma: { type: "Point", coordinates: [-46.6559, -23.5614] } },
  { _id: "ônibus", forma: { type: "LineString", coordinates: [[-46.66, -23.56], [-46.65, -23.55]] } },
  { _id: "bairro", forma: { type: "Polygon", coordinates: [[
      [-46.67, -23.57], [-46.64, -23.57], [-46.64, -23.55], [-46.67, -23.55], [-46.67, -23.57]
  ]] } }
]).acknowledged
db.lugares.createIndex({ forma: "2dsphere" })
```

O resultado:

```text resposta
true
forma_2dsphere
```

No polígono, o último ponto é **igual ao primeiro**: é o nó que fecha a cerca. E há colchetes a mais, porque ele pode ter **buracos**: a primeira lista é o contorno, e as outras, os buracos.

## Longitude primeiro

Os mapas e as pessoas dizem "latitude, longitude". O GeoJSON é ao contrário:

| Fonte | Ordem | Avenida Paulista |
| --- | --- | --- |
| Google Maps, GPS | latitude, longitude | `-23.5614, -46.6559` |
| **GeoJSON** | **longitude**, latitude | `[-46.6559, -23.5614]` |

Trocar os dois **não dá erro**: `[-23.56, -46.65]` é um ponto válido, no meio do oceano Atlântico. A busca só não acha nada.

A latitude vai de -90 a 90. Se ela passar disso, o banco percebe:

```js mongosh
db.lugares.insertOne({ _id: "errado", forma: { type: "Point", coordinates: [-23.56, -146.65] } })
```

O resultado:

```text resposta
Longitude/latitude is out of bounds, lng: -23.56 lat: -146.65
```

## O índice

O `2dsphere` recusa coordenadas impossíveis, como você viu, e acelera [achar o mais perto](/conceitos/near-e-geonear) e [achar dentro](/conceitos/geowithin). Ele aceita outros campos juntos: `{ forma: "2dsphere", tipo: 1 }`.

## Proteger na entrada

```js trecho
const ponto = ({ latitude, longitude }) => ({ type: "Point", coordinates: [longitude, latitude] });
```

Uma função só, com os nomes escritos. Ninguém mais no código monta a lista à mão.

> [!nao] Coordenadas como texto
>
> `["-46.65", "-23.56"]`, vindas de um formulário, são texto. O índice recusa. Converta com `Number()`.

> [!atencao] Casas decimais
>
> Quatro casas são uns 11 metros; seis, uns 10 centímetros. Guardar quinze só ocupa espaço. E lembre que a localização exata de uma pessoa é dado pessoal.
