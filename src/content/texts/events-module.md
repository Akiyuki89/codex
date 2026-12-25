## O que é o módulo events?

> [!definicao]
>
> O módulo **Events (`events`)** traz a classe `EventEmitter`, que define a “alma” do Node.js. Servidor HTTP, streams, sockets e o próprio `process` herdam dela.

## O conceito — pub/sub dentro do processo

O `EventEmitter` faz objetos conversarem sem que um conheça o outro:

- **Emitter (publicador):** o objeto que dispara o evento, com `emit`.
- **Listener (assinante):** a função que reage ao evento, registrada com `on`.

> [!atencao] Eventos do Node não são assíncronos
>
> Muita gente acha que eles funcionam como o RabbitMQ ou o Kafka. É mito. O `emit()` executa todos os listeners **de forma síncrona**, na ordem em que foram registrados. Se um deles travar, trava o `emit` e, com ele, o event loop.

## Uso básico — ouvir com on, disparar com emit

```js
import { EventEmitter } from "node:events";

class Logger extends EventEmitter {
  log(mensagem) {
    console.log(`[Logger]: ${mensagem}`);
    // Dispara o evento, passando dados
    this.emit("mensagem-logada", { id: 1, texto: mensagem });
  }
}

const logger = new Logger();

// Registra o listener
logger.on("mensagem-logada", (dados) => {
  console.log(`Listener ouviu! ID: ${dados.id}`);
});

logger.log("Iniciando sistema...");
// [Logger]: Iniciando sistema...
// Listener ouviu! ID: 1
```

Registre o listener **antes** de emitir. Um evento sem ouvintes se perde: ele não fica guardado.

## Variações de listeners

### Uma vez só com once

Escuta a **primeira** ocorrência e se remove sozinho. Útil para eventos de inicialização, como “banco conectado”.

```js
emissor.once("conectado", () => console.log("Só roda uma vez!"));

emissor.emit("conectado"); // roda
emissor.emit("conectado"); // ignorado
```

### Antes dos outros com prependListener

O `on` coloca o listener no final da fila. O `prependListener` coloca no começo, para quem precisa rodar antes de todos.

```js
emissor.prependListener("pedido", registrarAuditoria);
```

### Parar de ouvir com off

Essencial para evitar **vazamento de memória**. Guarde a referência da função: é ela que identifica o que remover.

```js
const aoMudar = () => console.log("Algo mudou");

emissor.on("mudanca", aoMudar);

// Mais tarde, ao encerrar ou limpar:
emissor.off("mudanca", aoMudar);
```

---

## O caso especial — o evento error

O evento chamado `error` tem um tratamento próprio. Se ele for emitido e **ninguém estiver escutando**, o Node lança uma exceção, que derruba o processo se não for capturada.

```js
const emissor = new EventEmitter();

// Sem listener, esta linha derruba a aplicação:
// emissor.emit("error", new Error("Falha catastrófica"));

emissor.on("error", (erro) => {
  console.error("Erro capturado:", erro.message);
});

emissor.emit("error", new Error("Algo deu errado"));
```

> [!atencao] Listener assíncrono
>
> O `emit` não espera Promises. Se um listener `async` falhar, o erro não chega ao evento `error`: vira uma rejeição sem tratamento. Use `try/catch` dentro dele.

## Arquitetura — estendendo o EventEmitter

Em aplicações reais, é comum criar uma classe que **estende** o emissor. Os eventos ficam junto do domínio a que pertencem.

```js
import { EventEmitter } from "node:events";

class Pedido extends EventEmitter {
  constructor(usuario) {
    super();
    this.usuario = usuario;
  }

  async processar() {
    this.emit("inicio", this.usuario);

    try {
      await cobrar(this.usuario);
    } catch (erro) {
      this.emit("falha", erro);
      return;
    }

    this.emit("sucesso", { status: "pago" });
  }
}

const pedido = new Pedido("Carlos");

// Quem envia e-mail não precisa estar dentro do Pedido
pedido.on("sucesso", (dados) => enviarConfirmacao(dados));
pedido.on("falha", (erro) => registrarErro(erro));

await pedido.processar();
```

O `emit("sucesso")` fica **fora** do `try`. Como os listeners são síncronos, um erro ao enviar o e-mail cairia no `catch` e um pedido já pago seria anunciado como falha.

## Vazamento de memória — o aviso dos 10 listeners

Ao registrar mais de **10 listeners** para o mesmo evento, o Node avisa:

```text
MaxListenersExceededWarning: Possible EventEmitter memory leak detected.
```

- **Diagnóstico:** em geral, você está registrando listeners dentro de um laço ou de uma função chamada várias vezes, como uma rota.
- **Solução:** revise os pares de `on` e `off`. Se você **realmente** precisa de muitos listeners, aumente o limite com `emissor.setMaxListeners(20)`.

## Eventos ou filas?

Dúvida comum de plenos e seniores: “por que usar o `EventEmitter` se posso usar o RabbitMQ?”

| | EventEmitter | RabbitMQ, Kafka |
| --- | --- | --- |
| Alcance | Dentro do mesmo processo | Entre serviços diferentes |
| Execução | Síncrona e muito rápida | Assíncrona, pela rede |
| Se o servidor reiniciar | O evento se perde | A mensagem pode ser persistida |
| Use para | Desacoplar módulos da mesma aplicação | Comunicar serviços e processar depois |

## Resumo

1. **Eventos são síncronos:** cuidado com código bloqueante dentro de um listener.
2. **Trate sempre o evento `error`:** sem listener, ele derruba o processo.
3. **Cuide do ciclo de vida:** use `once` ou `off` para evitar vazamentos.
4. **Evento é aviso, não garantia:** se a tarefa não pode se perder, use uma fila.
