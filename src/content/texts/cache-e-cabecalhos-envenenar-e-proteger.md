> [!definicao]
>
> Um **cache** guarda respostas prontas e as entrega a quem fizer o **mesmo pedido**. “Mesmo” é decidido pela **chave**, em geral o endereço. **Envenenar** é fazer o cache guardar uma resposta moldada por algo que está **fora** da chave.

> [!analogia] O quadro de respostas da secretaria
>
> Para não repetir, a secretária anota no quadro as perguntas e as respostas. *Que horas é a reunião?* **Às 19h.** Só que quem perguntou era do curso noturno, e ela respondeu para o noturno. Agora, o colégio inteiro chega às 19h. A anotação estava certa. Faltou escrever *para quem*.

```animacao
quadro-da-secretaria
```

## Ver no Nginx

Um portal pequeno responde a saudação no idioma de um cabeçalho, `X-Idioma`. Na frente, um Nginx com cache, que não sabe disso:

```nginx
location / {
    proxy_pass http://127.0.0.1:8953;
    proxy_cache q;
}
```

```text saída
idioma=en      Welcome    X-Cache: MISS
idioma=nenhum  Welcome    X-Cache: HIT
idioma=en      Welcome    X-Cache: HIT
```

A segunda pessoa não pediu inglês, e recebeu *Welcome*. O cache estava “funcionando”: `HIT`.

Aqui foi um idioma. Quando o cabeçalho ignorado entra em um **link** ou em um **script** da página, quem fez o primeiro pedido decide o que todos os outros carregam. O caso clássico é o `X-Forwarded-Host`, usado pelo programa para montar endereços.

## Dois consertos

**Se o programa usa, a chave tem de saber:**

```nginx
proxy_cache_key "$scheme$host$request_uri $http_x_idioma";
```

```text saída
idioma=en      Welcome    X-Cache: MISS
idioma=nenhum  Bem-vinda  X-Cache: MISS
idioma=en      Welcome    X-Cache: HIT
```

**Se o programa não precisa, não deixe chegar:**

```nginx
proxy_set_header X-Idioma "";
```

```text saída
idioma=en      Bem-vinda  X-Cache: MISS
idioma=nenhum  Bem-vinda  X-Cache: HIT
idioma=en      Bem-vinda  X-Cache: HIT
```

Prefira o segundo sempre que puder. Um cabeçalho que não chega não envenena. O programa também pode avisar com `Vary: X-Idioma`, que o Nginx e as CDNs respeitam em graus diferentes. Confira a sua.

## O defeito irmão: guardar o que é de alguém

Outra falha faz o cache guardar uma página **pessoal** e servi-la a estranhos (*web cache deception*). Costuma nascer de uma regra por extensão, “guarde tudo que termina em `.css`”, combinada com um programa que aceita sobras no endereço. O cache vê um estilo. O programa entrega o boletim.

Defesas:

- página com login responde `Cache-Control: no-store`, ou `private`;
- o cache **respeita** esse cabeçalho. Regra por extensão não deve passar por cima;
- guarde por **pasta** de arquivos estáticos, e não por terminação;
- endereço com sobra responde 404.

## A tabela da equipe

| Tipo de página | Cabeçalho |
| --- | --- |
| arquivo com resumo no nome | `public, max-age=31536000, immutable` |
| página pública | `public, max-age=60` |
| página com login | `private, no-store` |
| resposta de erro | pouco tempo, ou nada |

A última linha evita outro problema: um pedido estranho provoca erro, o erro entra no cache, e a página some para todos por uma hora.

## Perceber

- resposta com o conteúdo de outra pessoa: trate como **incidente**, e limpe o cache antes de investigar;
- `X-Cache: HIT` em rota com login;
- cabeçalhos `X-` desconhecidos variando em pedidos ao mesmo endereço;
- queixa de “o site está estranho só para alguns”. Pontos diferentes da CDN guardam coisas diferentes.

- [ ] Lista dos cabeçalhos que o programa lê. Cada um: na chave, ou apagado na entrada.
- [ ] `X-Forwarded-*` aceito só do próprio proxy.
- [ ] Teste: duas contas, mesmo endereço, nenhuma página repetida.
- [ ] Botão conhecido para limpar o cache, treinado.

Os [laboratórios de cache](https://portswigger.net/web-security/web-cache-poisoning) cobrem o lado ofensivo.

> [!nao] Nginx de verdade, idioma de mentira
>
> Rodou o Nginx 1.24 em `127.0.0.1`. Nenhuma CDN foi testada.

> [!atencao] Peça duas vezes
>
> Abra uma página do portal com login, copie o endereço e abra em uma janela anônima. Se aparecer algo seu, pare tudo.

## Fontes

- [RFC 9111: cache no HTTP](https://www.rfc-editor.org/rfc/rfc9111)
- [Nginx: `proxy_cache_key`](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_cache_key)
