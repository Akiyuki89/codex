> [!definicao]
>
> O **Development Mode** faz a Cloudflare **ignorar o cache** do domínio por **três horas**. Todo pedido vai à origem, e você vê o resultado de cada mudança. Depois, ele se desliga sozinho.

> [!analogia] O lençol sobre os móveis
>
> O pintor cobre os móveis para trabalhar. Eles **continuam ali embaixo**, do mesmo jeito. Quando o lençol sai, a sala reaparece como era, com o sofá velho que você esqueceu de trocar.

```animacao
lencol-no-sofa-cloudflare
```

## Quando usar

Você mudou o `tema.css` no servidor, recarregou e nada mudou. Precisa ajustar, olhar, ajustar de novo, dez vezes. Limpar o cache a cada tentativa cansa; o modo de desenvolvimento resolve com um botão.

## Ligando

No painel, em **Caching > Configuration**, ligue a chave **Development Mode**. Pela API, o formato da documentação é este:

```bash
curl -X PATCH "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/settings/development_mode" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  --json '{"value":"on"}'
```

Enquanto ele estiver ligado, todas as respostas trazem `cf-cache-status: DYNAMIC`. O **Polish**, que comprime imagens, também para. As outras funções, como regras e firewall, seguem valendo.

## O que acontece com as cópias

Este teste mostra a parte que engana. A origem lê o estilo de um arquivo, e o proxy de brinquedo tem o mesmo botão:

```js origem.js
import http from "node:http";
import { readFileSync } from "node:fs";

http.createServer((q, r) => {
  r.setHeader("Cache-Control", "max-age=3600");
  r.end(readFileSync("tema.css"));
}).listen(4622, "127.0.0.1");
```

```text cinco momentos
publiquei                       fundo: azul  MISS
mudei o arquivo                 fundo: azul  HIT
liguei o modo                   fundo: verde  DYNAMIC
desliguei o modo                fundo: azul  HIT
limpei o arquivo                fundo: verde  MISS
```

Repare na quarta linha: ao desligar, **a versão velha voltou**. O modo só cobre as cópias; ele não as joga fora. O último passo do trabalho é sempre [limpar](/conceitos/limpar-o-cache-da-cloudflare) o que mudou.

## Um roteiro que funciona

**Uma tarde de ajustes no visual**

```fluxo
Ligue o Development Mode
No navegador, abra o F12 e marque "Desativar cache" na aba Rede
Mude, recarregue, repita
Terminou: limpe os arquivos que mudaram
Desligue o Development Mode
Visite duas vezes e veja o HIT voltar
```

O segundo passo cuida do cache do **navegador**, que a Cloudflare não alcança. Ele só vale enquanto o F12 estiver aberto.

## Modo, limpeza, regra ou pausa

| Você quer | Use |
| --- | --- |
| Ver mudanças seguidas por uma tarde | Development Mode |
| Atualizar um arquivo já pronto | Limpar por URL |
| Um caminho sempre sem cache | [Cache Rule](/conceitos/cache-rules) com Bypass cache |
| Tirar a Cloudflare do meio para achar um defeito | Pausar o domínio, no [painel](/conceitos/painel-da-cloudflare) |

## O preço de usar em um site movimentado

O botão vale para **todos os visitantes**, não apenas para você. Por três horas, cada pedido chega ao seu servidor. Se ele só aguenta o movimento por causa do cache, vai cair.

Nesse caso, crie um endereço de testes, como `teste.exemplo.com.br`, com uma regra que pule o cache só nele. Os visitantes continuam no site normal.

> [!nao] Esquecer ligado e culpar a Cloudflare
>
> Se o site ficou lento "do nada" e tudo está em `DYNAMIC`, confira este botão primeiro. A boa notícia é que ele se desliga em três horas.

> [!atencao] Melhor que o botão
>
> Se o seu processo de build põe um hash no nome dos arquivos, cada mudança já nasce com endereço novo, e este botão quase perde a utilidade.
