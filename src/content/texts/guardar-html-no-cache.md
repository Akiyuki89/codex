> [!definicao]
>
> Guardar **HTML** na borda é manter a **página já montada** perto do visitante. O servidor não precisa consultar o banco nem montar nada enquanto a cópia valer.

> [!analogia] O prato do dia
>
> No almoço, a cozinha não faz cada feijoada do zero. Ela deixa a **panela pronta** e só serve. Quem pede "sem cebola" espera, porque é **só dele**. O segredo está em saber o que é prato do dia e o que é pedido especial.

```animacao
panela-pronta-cloudflare
```

## O que pode e o que não pode

| Página | Guardar? | Por quê |
| --- | --- | --- |
| Post do blog, ajuda, página institucional | Sim | Igual para todos |
| Vitrine da loja | Sim, por pouco tempo | O preço muda |
| Resultado de busca | Com cuidado | Muitas variações, pouco aproveitamento |
| Carrinho, conta, painel | **Nunca** | É de uma pessoa |

A pergunta de teste: *se eu imprimir esta página e entregar para um desconhecido, tem problema?* Se tiver, não guarde.

## Quanto isso alivia

A origem abaixo leva 120 milésimos de segundo para montar cada página, como se consultasse um banco. Ela pede cópia de 30 segundos na borda:

```js origem.js
import http from "node:http";

http.createServer(async (q, r) => {
  await new Promise((ok) => setTimeout(ok, 120));
  r.setHeader("Cache-Control", "public, max-age=0, s-maxage=30");
  r.end("<h1>Receita de bolo</h1>");
}).listen(4572, "127.0.0.1");
```

```js visitas.js
let total = 0;
for (let i = 0; i < 40; i++) {
  const antes = performance.now();
  await (await fetch("http://127.0.0.1:4571/blog/bolo")).text();
  total += performance.now() - antes;
}
const naOrigem = await (await fetch("http://127.0.0.1:4571/__origem")).text();
console.log(`${naOrigem} de 40 visitas chegaram à origem`);
console.log(`tempo médio: ${total / 40 < 20 ? "menos de 20 ms" : "mais de 100 ms"}`);
```

Primeiro com o comportamento padrão do proxy de brinquedo, que imita a Cloudflare e não guarda HTML:

```text sem regra
40 de 40 visitas chegaram à origem
tempo médio: mais de 100 ms
```

Agora com uma regra que torna `/blog` candidato ao cache:

```text com a regra
1 de 40 visitas chegaram à origem
tempo médio: menos de 20 ms
```

Trinta segundos parecem pouco. Em um pico de cem visitas por segundo, porém, são três mil visitas para cada ida à origem.

## Na Cloudflare

1. **Na origem**, mande `Cache-Control: public, max-age=0, s-maxage=300` nas páginas públicas. O navegador sempre confere, a borda segura por cinco minutos.
2. **No painel**, crie uma [Cache Rule](/conceitos/cache-rules) com o filtro das páginas públicas e **Eligible for cache**.
3. No **Edge TTL**, escolha usar o cabeçalho e, sem ele, **não guardar**. Assim uma página esquecida fica de fora.
4. Tire quem fez login com o cookie de sessão, como em [não guardar página de quem fez login](/conceitos/nao-guardar-pagina-com-login).
5. Visite duas vezes e procure o `HIT`.

Um filtro que junta tudo:

```text filtro da regra
http.host eq "www.exemplo.com.br"
and http.request.method eq "GET"
and starts_with(http.request.uri.path, "/blog/")
and not http.cookie contains "sessao="
```

## As partes que mudam

Uma página quase igual para todos costuma ter um pedaço pessoal: "Olá, Ana", o número do carrinho. O caminho é **guardar a página sem esse pedaço** e buscá-lo depois, com JavaScript, em um endereço que não vai para o cache:

```html pagina.html
<span id="ola">Entrar</span>
<script type="module">
  const r = await fetch("/api/eu");
  if (r.ok) document.querySelector("#ola").textContent = "Olá, " + (await r.json()).nome;
</script>
```

A página chega na hora, e o nome aparece logo depois.

## Quando publicar algo novo

Você escreveu um post e ele não aparece. Há três saídas, da mais automática à mais trabalhosa:

- deixar um prazo curto e esperar;
- [limpar](/conceitos/limpar-o-cache-da-cloudflare) as páginas que mudaram, com uma chamada de API no final da publicação;
- [servir a antiga enquanto busca a nova](/conceitos/stale-while-revalidate-na-cloudflare).

> [!sim] E o WordPress?
>
> Existe um serviço pronto para ele, que guarda o HTML e limpa sozinho a cada publicação: o [APO](/conceitos/wordpress-com-apo).

> [!nao] Formulário com token escondido
>
> Muitos sistemas põem no HTML um código antifraude, o **CSRF**, válido para uma sessão. Guardada a página, todos recebem o mesmo código e o envio falha. Não guarde página com formulário protegido, ou busque o código à parte.

> [!atencao] Teste em uma janela anônima e logado
>
> Faça as duas visitas nos dois casos. Anônimo deve dar `HIT`. Logado deve dar `DYNAMIC`. Se logado der `HIT`, desligue a regra na hora e limpe o cache.
