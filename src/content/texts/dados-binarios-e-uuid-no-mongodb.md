> [!definicao]
>
> O tipo **binário** guarda bytes sem interpretar. O **UUID** é um identificador de 16 bytes, feito para nunca se repetir, e é guardado nesse tipo.

> [!analogia] Caixa lacrada
>
> O correio leva a caixa sem saber o que há dentro. Só confere a **etiqueta** do lado de fora: "vidro", "documento". O binário é a caixa. O UUID é uma caixa com uma etiqueta que o banco reconhece.

```animacao
caixa-lacrada-mongodb
```

## UUID

```js mongosh
const u = UUID("0197c1a0-5b3e-7c4a-9d21-3f5a6b7c8d9e")
db.aparelhos.insertOne({ _id: u, dono: "Bia" }).acknowledged
db.aparelhos.findOne({ _id: u })
db.aparelhos.findOne({ _id: "0197c1a0-5b3e-7c4a-9d21-3f5a6b7c8d9e" })
```

O resultado:

```text resposta
{ _id: UUID('0197c1a0-5b3e-7c4a-9d21-3f5a6b7c8d9e'), dono: 'Bia' }
null
```

A última busca usou **texto** e não achou, como acontece com o [ObjectId](/conceitos/objectid).

## ObjectId ou UUID?

| | ObjectId | UUID |
| --- | --- | --- |
| Tamanho | 12 bytes | 16 bytes |
| Quem conhece | O mundo MongoDB | Quase toda ferramenta |
| Nasce em ordem | Sim | Só na versão 7 |
| Bom quando | O dado vive só no MongoDB | O mesmo código circula em vários sistemas |

Se for usar UUID no `_id`, prefira a **versão 7**. A 4 é toda sorteada: as fichas novas caem em lugares espalhados do índice, e o banco trabalha mais.

## Bytes de verdade

```js miniatura.mjs
import { MongoClient, Binary } from "mongodb";
import { createHash } from "node:crypto";

const cliente = new MongoClient(process.env.MONGODB_URI);
const fotos = cliente.db().collection("fotos");

const bytes = Buffer.from("faz de conta que é uma imagem");
await fotos.insertOne({
  _id: "ana",
  miniatura: new Binary(bytes),
  sha256: createHash("sha256").update(bytes).digest("hex"),
});

const foto = await fotos.findOne({ _id: "ana" });
console.log("bytes:", foto.miniatura.length());
console.log("texto de volta:", Buffer.from(foto.miniatura.buffer).toString());
await cliente.close();
```

```bash
node miniatura.mjs
```

```text saída
bytes: 30
texto de volta: faz de conta que é uma imagem
```

## Quando cabe no campo

- Miniatura de poucos KB: tudo bem.
- Assinatura digital ou hash: tudo bem.
- Foto do celular, PDF, vídeo: [guarde fora](/conceitos/arquivos-no-banco-ou-fora).

> [!nao] Guardar a imagem como texto Base64
>
> O Base64 aumenta o tamanho em cerca de um terço, e a ficha inteira fica pesada até para mostrar o nome da pessoa. Se for guardar no banco, use o tipo binário.

> [!atencao] UUID antigo de Java e C#
>
> Programas velhos gravaram UUIDs com os bytes em outra ordem (subtipo 3). O mesmo UUID aparece diferente em cada linguagem. Em sistemas novos, use sempre o formato padrão, o subtipo 4.
