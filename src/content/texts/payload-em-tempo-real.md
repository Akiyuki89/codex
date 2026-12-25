> [!definicao]
>
> **Serializar** é transformar o objeto em texto ou bytes para enviar. O formato define o **tamanho** e o **trabalho** da CPU.

> [!analogia] Fazer a mala
>
> Antes de comprar a mala a vácuo, **tire os três casacos** que você não vai usar. Compactar bagunça continua ocupando espaço.

## Primeiro, mande menos

| Em vez de | Mande |
| --- | --- |
| O pedido inteiro a cada mudança | Só `{ "id": "p_7", "status": "enviado" }` |
| Uma mensagem por movimento do mouse | Uma a cada 50 ms, com a última posição |
| `120.48837261` | `120.5` |

## JSON ou binário?

A mesma mensagem pequena, medida:

```text
{"type":"posicao","x":120.5,"y":88.25,"id":42}
JSON:        46 bytes
MessagePack: 42 bytes
```

Quase igual, porque os **nomes dos campos** continuam lá. O ganho aparece com listas de números, ou com [Protobuf](/conceitos/protocol-buffers), que não envia os nomes.

| Formato | Bom | Ruim |
| --- | --- | --- |
| JSON | Legível, sem biblioteca | Maior |
| MessagePack | Sem esquema, um pouco menor | Difícil de ler no DevTools |
| Protobuf | Muito menor | Exige esquema dos dois lados |

## Compressão

```ts
new WebSocketServer({ port: 8080, perMessageDeflate: { threshold: 1024 } }); // só acima de 1 KB
```

> [!atencao] Custa em cada conexão
>
> Tanto o `ws` quanto o Socket.IO vêm com ela **desligada**. Ela usa CPU e memória por conexão, e só compensa com textos grandes e repetitivos.

> [!nao] Imagem em base64 no socket
>
> Fica 33% maior e segura as outras mensagens atrás dela. Envie o arquivo por HTTP e mande só o endereço.
