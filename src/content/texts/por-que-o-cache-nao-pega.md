> [!definicao]
>
> Quando o cache "não pega", a causa está escrita na resposta. O método é pedir o endereço **duas vezes**, ler o `cf-cache-status` da segunda e ir para a lista **daquela palavra**.

> [!analogia] A luz que não acende
>
> Um eletricista não troca a fiação inteira. Ele pergunta: **tem luz no resto da casa?** A lâmpada está boa? O interruptor? Cada resposta corta metade das possibilidades, e ele chega à causa em três perguntas.

```animacao
tres-perguntas-do-eletricista-cloudflare
```

## O roteiro

```ramos
O que veio no segundo pedido?
Leia cf-cache-status
Não existe esse cabeçalho -> nuvem cinza, ou outro serviço respondeu
HIT -> está funcionando
DYNAMIC -> o endereço não é candidato
BYPASS -> a resposta da origem impediu
MISS outra vez -> a chave muda, ou a cópia foi expulsa
EXPIRED sempre -> o prazo é curto demais
```

## Um programa que faz as perguntas

Ele funciona em qualquer site com a Cloudflare na frente. Leia, salve e rode com o seu endereço:

```js conferir.mjs
const url = process.argv[2];
await (await fetch(url)).arrayBuffer();              // primeiro pedido: só aquece
await new Promise((ok) => setTimeout(ok, 300));
const r = await fetch(url);
await r.arrayBuffer();

const cab = (nome) => r.headers.get(nome) ?? "";
const status = cab("cf-cache-status");
const cc = cab("cache-control");
const temExtensao = /\.\w{2,5}$/.test(new URL(url).pathname);

const causas = {
  "": "o pedido não passou pelo cache da Cloudflare",
  HIT: "está funcionando",
  DYNAMIC: temExtensao ? "regra mandando pular, modo de desenvolvimento ou extensão fora da lista"
                       : "sem extensão: falta uma Cache Rule",
  BYPASS: cab("set-cookie") ? "a origem mandou Set-Cookie"
        : /no-store|private/.test(cc) ? `a origem proibiu: ${cc}` : "veja tamanho, Vary e Authorization",
  MISS: "peça de novo; se insistir, a chave muda ou há poucas visitas",
};
console.log(`${new URL(url).pathname}  ${status || "(vazio)"}\n  ${causas[status] ?? "cópia vencida: veja o prazo"}`);
```

Aqui, contra cinco endereços do proxy de brinquedo e um servidor sem nada na frente:

```text diagnóstico
/logo.png  HIT
  está funcionando
/produtos  DYNAMIC
  sem extensão: falta uma Cache Rule
/tema.css  BYPASS
  a origem mandou Set-Cookie
/nota.pdf  BYPASS
  a origem proibiu: private
/logo.png  (vazio)
  o pedido não passou pelo cache da Cloudflare
```

## DYNAMIC

A decisão foi tomada **antes** de olhar a guarda. Confira, nesta ordem:

1. O endereço termina em uma [extensão da lista](/conceitos/o-que-a-cloudflare-guarda)? HTML e JSON não entram.
2. Alguma [Cache Rule](/conceitos/cache-rules) manda pular?
3. O [modo de desenvolvimento](/conceitos/modo-de-desenvolvimento-da-cloudflare) está ligado?
4. O pedido é `POST`? Só `GET` e `HEAD` valem.

## BYPASS

O pedido era bom, e a **resposta** estragou:

- **`Set-Cookie`** em arquivo estático. Tire-o na origem.
- **`Cache-Control: private` ou `no-store`.** Muitos sistemas mandam isso em tudo, por padrão.
- **`Vary: *`**, que proíbe qualquer reaproveitamento.
- O pedido trouxe **`Authorization`** e a resposta não disse `public`.
- O arquivo passa do tamanho máximo, 512 MB fora do Enterprise.

## MISS que não acaba

- **O endereço muda.** Um número de sessão, um horário ou um `utm_` depois do "?" cria uma [chave nova](/conceitos/chave-do-cache) por visita.
- **Poucas visitas.** A cópia sai antes do próximo pedido. Ligue o [Tiered Cache](/conceitos/tiered-cache).
- **Cidades diferentes.** As três letras no fim do `cf-ray` mudaram? Cada cidade tem a sua guarda.
- **Alguém limpou** o cache agora há pouco, talvez a própria publicação.

## Melhorar o número geral

No painel, em **Caching**, a visão geral mostra a parte dos pedidos atendida pela borda. Ordene pelos endereços com mais `MISS` e `DYNAMIC` e ataque **de cima para baixo**: os dez primeiros costumam explicar quase tudo.

Não persiga 100%. Uma loja com muito carrinho e login fica bem com um número menor que o de um blog. Compare o site com ele mesmo, antes e depois de cada mudança.

> [!nao] Mudar cinco coisas de uma vez
>
> Se funcionar, você não sabe o que resolveu. Se piorar, também não. Mude uma, limpe aquele endereço, peça duas vezes e só então passe à próxima.

> [!atencao] Compare com a origem
>
> Peça o mesmo arquivo direto ao seu servidor, sem a Cloudflare, com `curl --resolve`, como em [conferir a Cloudflare](/conceitos/conferir-a-cloudflare). Se o `Set-Cookie` já sai de lá, o problema não é da borda.
