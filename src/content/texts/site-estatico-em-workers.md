> [!definicao]
>
> Um **site estático** é feito só de arquivos prontos: HTML, CSS, imagens e JavaScript que roda no navegador. No Workers, você aponta uma pasta, e a Cloudflare entrega esses arquivos **pelo data center mais perto do visitante**. Não há servidor nem código seu rodando.

> [!analogia] O totem de folhetos do hotel
>
> No saguão há um totem com mapas e cardápios. O hóspede pega o que quer. **Ninguém atende**, não há fila, e mil pessoas podem servir-se sem cansar um funcionário. Quando o cardápio muda, alguém troca a pilha inteira de uma vez.

```animacao
totem-de-folhetos-cloudflare
```

## O projeto inteiro

```arvore
sorveteria/
  wrangler.jsonc (diz qual é a pasta)
  publico/
    index.html
    sabores.html
    404.html
    estilo.css
    unidades/
      index.html
```

```json wrangler.jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "sorveteria",
  "compatibility_date": "2026-12-01",
  "assets": {
    "directory": "./publico",
    "not_found_handling": "404-page"
  }
}
```

Não existe a linha `main`. **Sem `main`, não há código**, e todo pedido é de arquivo.

## Ver antes de publicar

`npx wrangler dev` sobe o site no computador. Estes são cinco pedidos a ele:

```text endereço, código da resposta e o que veio
/               200  Sorveteria da esquina
/sabores        200  Sabores
/sabores.html   307 -> /sabores 
/unidades       307 -> /unidades/ 
/unidades/      200  Unidades
/casquinha      404  Essa página derreteu
```

Três coisas para notar:

- `/sabores` funciona **sem** o `.html`. Quem pede com `.html` é mandado para o endereço limpo.
- Pasta com `index.html` termina **com** barra.
- Endereço que não existe devolve a **sua** página 404, com o código 404 de verdade.

Esse comportamento se chama `html_handling`, e o padrão `auto-trailing-slash` atende a maioria dos sites. As letras contam: `/Sabores` não acha `sabores.html`.

## O navegador não baixa duas vezes

Cada arquivo sai com um **ETag**, que é a impressão digital do conteúdo. Na segunda visita, o navegador mostra a digital e pergunta se mudou:

```text primeira visita e segunda visita
HTTP/1.1 200 OK
Cache-Control: public, max-age=0, must-revalidate

HTTP/1.1 304 Not Modified
```

O **304** quer dizer "o que você tem ainda vale". Nenhum byte do arquivo foi enviado de novo. O `max-age=0, must-revalidate` é o padrão: guarda, mas sempre pergunta. Para arquivos com número no nome, vale [guardar por um ano](/conceitos/redirects-e-headers-em-workers).

## Deixar arquivos de fora

Tudo o que está na pasta **vai para a internet**. Para barrar rascunhos, crie um `.assetsignore`, que funciona como o [.gitignore](/conceitos/gitignore):

```text publico/.assetsignore
rascunhos/
*.psd
.DS_Store
```

```text o rascunho existe na pasta, mas não é entregue
preco-novo.html
pedindo o rascunho: 404
```

## Publicar

```bash
npx wrangler deploy
```

O comando pede login na primeira vez e devolve um endereço `sorveteria.suaconta.workers.dev`. Depois, ligue [o seu domínio](/conceitos/dominio-proprio-em-workers). A saída não aparece aqui porque este artigo não usa conta real.

Se a pasta tem um `index.html` e você ainda **não** tem configuração, o Wrangler propõe uma. Com `--dry-run` ele só mostra:

```text npx wrangler setup --dry-run numa pasta com um index.html
Detected Project Settings:
 - Worker Name: padaria
 - Framework: Static
 - Output Directory: .
📄 Create wrangler.jsonc:
  {
    "$schema": "node_modules/wrangler/config-schema.json",
    "name": "padaria",
    "compatibility_date": "2026-12-17",
    "observability": {
      "enabled": true
    },
    "assets": {
      "directory": "."
    }
  }
```

Para site **novo**, a documentação de dezembro de 2026 também apresenta a [CLI `cf`](/conceitos/cli-da-cloudflare), com `cf init` e `cf deploy`. Os dois caminhos chegam ao mesmo lugar.

## Limites de dezembro de 2026

| | Grátis | Pago |
| --- | --- | --- |
| Arquivos por versão | 20 mil | 100 mil |
| Tamanho de um arquivo | 25 MiB | 25 MiB |
| Pedidos a arquivos | Sem limite | Sem limite |

Vídeo grande não cabe aqui. Ele vai para o [R2](/conceitos/r2-da-cloudflare). Além do tamanho, a entrega de arquivos do Workers **não atende pedidos de pedaço** (`Range`), e o Safari precisa disso para tocar vídeo.

> [!nao] Cada publicação é uma foto completa
>
> O deploy não mistura arquivos novos com antigos. A versão nova traz a pasta inteira, e a anterior fica guardada para [voltar atrás](/conceitos/voltar-atras-em-workers).

> [!atencao] Aponte para a pasta certa
>
> Olhe de novo a sugestão do Wrangler: `"directory": "."`. O ponto publica **a pasta inteira**, com rascunho, anotação e o que mais estiver ali. Deixe os arquivos do site numa pasta só deles, como `publico` ou `dist`.
