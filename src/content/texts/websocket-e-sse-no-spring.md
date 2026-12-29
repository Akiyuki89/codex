> [!definicao]
>
> Em uma conversa web comum, o cliente pergunta e o servidor responde. Com **SSE** (*Server-Sent Events*), a resposta **não termina**: o servidor vai mandando avisos. Com **WebSocket**, a conexão vira um canal em que **os dois lados** falam quando querem.

> [!analogia] O rádio e o walkie-talkie
>
> Ligue o **rádio** no jogo de futebol: o locutor fala, você ouve. Não precisa perguntar “e agora?” a cada minuto. Mas também não adianta gritar com o rádio. O **walkie-talkie** é outra coisa: os dois têm um botão, e cada um fala quando quer. Ele é mais trabalhoso, precisa de bateria dos dois lados e de combinar quem fala. Para ouvir o jogo, o rádio basta.

```animacao
radio-e-walkie-talkie-java
```

## O rádio: SSE

A Bia quer ver na tela quando o pedido ficar pronto.

```java src/main/java/cantina/PainelController.java
package cantina;

import java.io.IOException;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
class PainelController {

    @GetMapping(path = "/pedidos/{id}/avisos", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    SseEmitter acompanhar(@PathVariable int id) {
        var radio = new SseEmitter(30_000L);          // fecha depois de 30 s
        Thread.startVirtualThread(() -> {
            try {
                for (String etapa : new String[] {"recebido", "no forno", "pronto"}) {
                    radio.send(SseEmitter.event().name("etapa").data(etapa));
                    Thread.sleep(200);
                }
                radio.complete();
            } catch (IOException | InterruptedException e) {
                radio.completeWithError(e);           // o cliente foi embora
            }
        });
        return radio;
    }
}
```

O método **devolve logo** o `SseEmitter`, e a resposta fica aberta. Quem fala é outra thread.

```text saída
event:etapa
data: recebido

event:etapa
data: no forno

event:etapa
data: pronto
```

É texto comum, com uma linha vazia entre os avisos. No navegador, são três linhas:

```js
const radio = new EventSource("/pedidos/7/avisos");
radio.addEventListener("etapa", e => mostrar(e.data));
```

Se a internet cair, o navegador **liga o rádio de novo** sozinho.

## O walkie-talkie: WebSocket

O balcão e a cozinha precisam conversar.

```java src/main/java/cantina/Conversa.java
package cantina;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.*;
import org.springframework.web.socket.config.annotation.*;
import org.springframework.web.socket.handler.*;

class Conversa extends TextWebSocketHandler {
    private final Set<WebSocketSession> ligados = ConcurrentHashMap.newKeySet();

    @Override
    public void afterConnectionEstablished(WebSocketSession s) {
        ligados.add(new ConcurrentWebSocketSessionDecorator(s, 5_000, 64 * 1024));
    }

    @Override
    protected void handleTextMessage(WebSocketSession de, TextMessage m) throws IOException {
        for (var s : ligados) {
            if (!s.getId().equals(de.getId())) s.sendMessage(m);     // todos, menos quem falou
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession s, CloseStatus motivo) {
        ligados.removeIf(x -> x.getId().equals(s.getId()));
    }
}

@Configuration
@EnableWebSocket
class LigarConversa implements WebSocketConfigurer {
    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry r) {
        r.addHandler(new Conversa(), "/conversa").setAllowedOrigins("https://cantina.exemplo");
    }
}
```

O `ConcurrentWebSocketSessionDecorator` é importante: uma sessão **não aceita** duas threads falando ao mesmo tempo. Ele põe as mensagens em fila e desiste de quem está lento demais.

Com dois programas ligados, cada um falando uma vez:

```text saída
cozinha ouviu: dois cafés para a mesa 4
balcão ouviu: acabou o leite
de outro site: 403
```

A última linha vem do `setAllowedOrigins`. Sem ele, só o seu próprio endereço é aceito. Nunca use `*`: qualquer site aberto no navegador da Bia poderia conversar em nome dela.

## Qual escolher

| | Perguntar de tempos em tempos | SSE | WebSocket |
| --- | --- | --- | --- |
| Quem fala | O cliente | O servidor | Os dois |
| Reconecta sozinho | Não se aplica | **Sim** | Você escreve |
| Usa a web comum | Sim | **Sim** | Não, troca de protocolo |
| Bom para | Algo que muda a cada minuto | Avisos, progresso, texto que vai saindo | Chat, jogo, edição em conjunto |

Comece pela esquerda. Vá para a direita só quando precisar.

## Dois servidores

A Bia está ligada no servidor A. O aviso nasceu no servidor B. A lista `ligados` mora na memória de **cada um**, e o aviso não chega. A saída é um intermediário, como o Redis ou o RabbitMQ, que repassa a mensagem a todos os servidores.

- [ ] Toda conexão tem um tempo máximo
- [ ] Quem sai é retirado da lista
- [ ] Conferi **quem** está ligando, além de onde
- [ ] Há um sinal de vida de tempos em tempos

> [!nao] STOMP
>
> É um protocolo por cima do WebSocket, com canais e assinaturas prontos. O Spring o entende com `@MessageMapping`, e ele evita que você invente o seu.

> [!atencao] A conexão que não existe mais
>
> O celular entrou no túnel. Para o servidor, a conexão parece aberta por muitos minutos. Mande algo pequeno de tempos em tempos: quando o envio falhar, retire a pessoa.
