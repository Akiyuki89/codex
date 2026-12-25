> [!definicao]
>
> **Colaboração em tempo real** é várias pessoas editando a mesma coisa ao mesmo tempo. O difícil é o **conflito**.

> [!analogia] A mesma lousa
>
> **Trava:** só quem está com o giz escreve. **Último vence:** o segundo apaga o que o primeiro escreveu. **CRDT:** cada letra tem o próprio lugar, então as duas frases **aparecem inteiras**.

## As opções, da simples à completa

| Estratégia | Como | Bom para |
| --- | --- | --- |
| Trava com prazo | "Ana está editando" | Formulário, registro |
| Último vence, por campo | Cada campo tem a sua data | Quadro de tarefas, formas em um desenho |
| **OT** | Um servidor reajusta as posições | Texto, com servidor central |
| **CRDT** | Os dados se juntam em qualquer ordem | Texto e uso **offline** |

## Por que texto é difícil

```animacao
duas-edicoes-se-juntam
```

O texto é `gato`. Ao mesmo tempo, Ana insere `o ` no começo, e Bia insere `s` na posição 4. Quando a edição de Ana chega, a posição 4 não é mais o fim: sai `o gasto`, em vez de `o gatos`.

**OT** (Operational Transformation) corrige a posição de Bia para 6. **CRDT** (Conflict-free Replicated Data Type) dá um **id** a cada letra, e não uma posição.

## Com uma biblioteca

```ts
import * as Y from "yjs";

const doc = new Y.Doc();
const texto = doc.getText("artigo");

doc.on("update", (bytes, origem) => {
  if (origem !== "rede") socket.emit("doc:mudou", bytes);
});
socket.on("doc:mudou", (bytes) => Y.applyUpdate(doc, new Uint8Array(bytes), "rede"));

texto.insert(0, "Olá");
```

> [!nao] Escrever o próprio CRDT
>
> É assunto de pesquisa, com casos difíceis de testar. Use Yjs ou Automerge.

## Trava com prazo

```ts
const consegui = await redis.set(`trava:doc:${id}`, usuarioId, "PX", 30_000, "NX");
```

O **prazo** é essencial: se a pessoa fechar o notebook, a trava se solta sozinha.

> [!atencao] Juntar não é o mesmo que fazer sentido
>
> O CRDT garante que todos vejam o **mesmo** resultado, e não que a frase fique boa. Guarde o histórico, com autor e data.
