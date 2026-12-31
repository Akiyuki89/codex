> [!definicao]
>
> No **controle otimista**, cada ficha tem um **número de versão**. A gravação só vale se o número ainda é o que você leu.

> [!analogia] Bilhete na geladeira
>
> Você leu "comprar leite" e saiu para pensar. Quando volta para **riscar e reescrever**, confere: o bilhete é o mesmo? Se alguém escreveu "e pão" nesse meio-tempo, você lê de novo antes de rabiscar por cima.

```animacao
bilhete-na-geladeira-mongodb
```

## O problema: a última gravação ganha

Ana e Beto abrem o mesmo cadastro. Ana muda o telefone e salva. Beto, com a tela antiga, muda o endereço e salva **a ficha inteira**. O telefone da Ana sumiu.

## A versão no filtro

```js editar.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const lojas = cliente.db().collection("lojas");
await lojas.insertOne({ _id: 1, fone: "1111", rua: "A", versao: 1 });

async function salvar(_id, versao, mudanca) {
  const nova = await lojas.findOneAndUpdate(
    { _id, versao },
    { $set: mudanca, $inc: { versao: 1 } },
    { returnDocument: "after" },
  );
  return nova ?? { erro: "alguém mudou esta ficha depois que você abriu" };
}

const telaDaAna = await lojas.findOne({ _id: 1 });
const telaDoBeto = await lojas.findOne({ _id: 1 });

console.log("Ana: ", await salvar(1, telaDaAna.versao, { fone: "2222" }));
console.log("Beto:", await salvar(1, telaDoBeto.versao, { rua: "B" }));
await cliente.close();
```

```bash
node editar.mjs
```

```text saída
Ana:  { _id: 1, fone: '2222', rua: 'A', versao: 2 }
Beto: { erro: 'alguém mudou esta ficha depois que você abriu' }
```

Beto não apagou nada. Ele recebe o aviso, vê o telefone novo e tenta outra vez.

## O que fazer com quem perdeu

```ramos
A versão mudou. E agora?
É uma pessoa em uma tela -> Mostre o que mudou e deixe decidir
É um programa somando algo -> Leia de novo, recalcule e grave
Mudaram campos diferentes -> Dá para juntar os dois
```

Para o programa, um laço com limite:

```js exemplo
for (let i = 0; i < 5; i++) {
  const atual = await lojas.findOne({ _id });
  const r = await salvar(_id, atual.versao, calcular(atual));
  if (!r.erro) return r;
}
throw new Error("muita gente mexendo nesta ficha");
```

## Muitas vezes nem precisa

| Situação | Saída mais leve |
| --- | --- |
| Somar, subtrair | `$inc`, com condição |
| Mudar um campo só | `$set` naquele campo, e não na ficha toda |
| Mudar de estado | Estado no filtro: `{ _id, estado: "aberto" }` |

O último é um controle otimista **sem número**: se o pedido já foi cancelado, o filtro não acha.

## No Mongoose

O campo `__v` que aparece nas fichas é uma versão, mas ele só protege algumas mudanças em listas. Para valer em tudo, crie o esquema com `{ optimisticConcurrency: true }`.

> [!nao] Mandar a ficha inteira de volta
>
> O problema nasce de `replaceOne` ou de um `$set` com **todos** os campos da tela. Envie só o que a pessoa mudou.

> [!atencao] O contrário é o pessimista
>
> Travar a ficha enquanto alguém edita: `{ editandoPor: "ana", ate: ... }`. Serve para textos longos, em que perder uma hora de trabalho dói. Sempre com prazo, para o caso de a pessoa fechar o notebook.
