> [!definicao]
>
> **Early Hints** é um **aviso antecipado**. Antes da página ficar pronta, a borda manda uma resposta curta, de código **103**, dizendo ao navegador: "vá baixando estes arquivos".

> [!analogia] A cozinha e o garçom
>
> O prato leva quinze minutos. O bom garçom não some: ele **já traz os talheres, o pão e a água**. Quando a comida chega, a mesa está posta e você começa a comer na hora.

```animacao
mesa-posta-cloudflare
```

## O tempo parado

Sem o aviso, o navegador pede a página e **espera de braços cruzados** enquanto o servidor consulta o banco. Só depois de ler o HTML ele descobre que precisa do estilo e da fonte, e pede de novo.

Este servidor local imita os dois casos. Ele demora 0,6 segundo para montar a página:

```js servidor.js
import http from "node:http";

http.createServer((pedido, resposta) => {
  if (pedido.url === "/com")
    resposta.writeEarlyHints({ link: "</tema.css>; rel=preload; as=style" });
  setTimeout(() => {
    resposta.setHeader("Link", "</tema.css>; rel=preload; as=style");
    resposta.end("<h1>pronto</h1>");
  }, 600);
}).listen(4821, "127.0.0.1");
```

```text o que chega e quando
0.0 s  HTTP/1.1 103 Early Hints
0.0 s  Link: </tema.css>; rel=preload; as=style
0.6 s  HTTP/1.1 200 OK
0.6 s  Link: </tema.css>; rel=preload; as=style
```

O aviso chegou **na hora**, e a página, 0,6 segundo depois. Nesse intervalo o navegador já baixou o estilo.

## Um site real

O site da Cloudflare usa o recurso. O `curl` mostra as duas respostas, uma depois da outra:

```text os códigos, na ordem
HTTP/2 103 
HTTP/2 200 
```

## Como a Cloudflare faz

Você não precisa programar o 103. O caminho é este:

**De onde sai a dica**

```fluxo
A sua página responde com um cabeçalho Link
A Cloudflare guarda esse Link
Alguém pede a página de novo
A borda manda o 103 na hora, com o Link guardado
Enquanto isso, o pedido segue até a origem
A página chega e encontra os arquivos adiantados
```

A sua parte é mandar o cabeçalho. Só valem `preload` e `preconnect`:

| Cabeçalho | Pede para |
| --- | --- |
| `Link: </tema.css>; rel=preload; as=style` | Baixar o estilo |
| `Link: </fonte.woff2>; rel=preload; as=font; crossorigin` | Baixar a fonte |
| `Link: <https://fotos.exemplo.com.br>; rel=preconnect` | Abrir a conexão com outro nome |

Uma etiqueta `<link>` dentro do HTML **não serve**: precisa ser cabeçalho.

## Ligando

Em **Speed > Settings > Content Optimization**, ligue **Early Hints**. Está em todos os planos. As condições, pela documentação de dezembro de 2026:

- endereço sem extensão, ou terminado em `.html`, `.htm` ou `.php`;
- resposta `200`, `301` ou `302`;
- visitante em HTTP/2 ou HTTP/3, com navegador que entenda o 103, como o Chrome.

Quem não entende ignora o aviso e recebe a página normal.

## Quando ajuda pouco

Se o HTML já está [guardado na borda](/conceitos/guardar-html-no-cache), ele chega tão depressa que não há tempo parado para aproveitar. A própria Cloudflare deixa de mandar o aviso quando a página fica pronta antes. O recurso brilha em páginas **montadas na hora**, como as de quem fez login.

## O que pôr na dica

Só o que **toda** visita precisa para desenhar o começo da tela: o estilo principal, uma fonte, talvez a imagem do topo. Dois ou três itens.

> [!nao] Adiantar vinte arquivos
>
> Tudo o que é urgente disputa a mesma conexão. Se você manda baixar vinte coisas, a que importa fica no meio da fila, e a página piora.

> [!atencao] O aviso é igual para todos
>
> A dica guardada vale pelo endereço, sem olhar login nem o que vem depois do "?". Ela pode sair antes da conferência de acesso. Por isso, não ponha nela nome de arquivo que revele algo reservado.
