> [!definicao]
>
> Uma **origem** é a soma de esquema, domínio e porta. Pela ***Same-Origin Policy***, o navegador impede que uma página de uma origem **leia** as respostas de outra. O **CORS**, *Cross-Origin Resource Sharing*, é o jeito de o dono da resposta abrir exceções.

> [!analogia] O despachante de confiança
>
> Você contrata um **despachante** que resolve tudo na rua. Um desconhecido pede: “vá à escola e traga o boletim da Ana”. O despachante até **vai**. Mas, na volta, lê o envelope: “entregar somente para: portal”. O desconhecido não está na lista, e o envelope **não é aberto** para ele. Repare em quem protegeu: foi o despachante, seguindo a instrução da escola. Se o desconhecido fosse à escola **sem despachante**, essa regra não valeria nada.

```animacao
despachante-de-confianca-cy
```

## O que é a mesma origem

Perguntamos ao próprio JavaScript, com `new URL(endereco).origin`:

| Endereço | Mesma origem de `https://portal.escola.example`? |
| --- | --- |
| `https://portal.escola.example/notas` | Sim |
| `https://portal.escola.example:443/x` | Sim, 443 é a porta padrão |
| `http://portal.escola.example/` | Não: outro esquema |
| `https://api.escola.example/` | Não: outro domínio |
| `https://portal.escola.example:8443/` | Não: outra porta |

Sem essa regra, qualquer aba aberta leria o seu e-mail na aba ao lado.

## Um bloqueio de verdade

Uma página de `forum.example` tentou ler a API da escola. O Console do Chromium 161:

```text Console
Access to fetch at 'https://api.escola.example/api/avisos' from origin 'https://forum.example' has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

Agora, o log do servidor para o mesmo tipo de pedido: `GET /api/avisos`, status **200**. O pedido **chegou** e foi **respondido**. O navegador é que não entregou a resposta à página.

Por isso um `POST` comum de outro site pode causar efeito mesmo com “erro de CORS” na tela. Quem cuida disso é a [proteção contra CSRF](/conceitos/cookies-e-sessoes).

## Quando o navegador pergunta antes

Pedidos fora do comum, como um `PATCH` ou um corpo em JSON, têm uma consulta prévia, o ***preflight***:

```text OPTIONS /api/alunos/eu
> origin: https://portal.escola.example
> access-control-request-method: PATCH
> access-control-request-headers: content-type

< HTTP/2 204
< access-control-allow-origin: https://portal.escola.example
< vary: Origin
< access-control-allow-methods: GET, PATCH
< access-control-allow-headers: Content-Type
< access-control-max-age: 600
```

Para o fórum, a mesma consulta voltou sem o `allow-origin`. Aí o `PATCH` nem saiu do navegador.

## Configurar com uma lista

```text nginx.conf
map $http_origin $origem_ok {
  default "";
  "https://portal.escola.example" $http_origin;
}

add_header Access-Control-Allow-Origin $origem_ok always;
add_header Vary Origin always;
```

Origem na lista recebe o cabeçalho. Fora dela, ele nem aparece. O `Vary: Origin` avisa os caches que a resposta muda conforme quem pede.

## A falha: a lista que aceita todo mundo

**Modelo mental.** Cansada do erro no Console, a pessoa faz o servidor **repetir** no cabeçalho a origem que chegou, com `Access-Control-Allow-Credentials: true`. É a escola dizendo “entregar para: quem perguntar”, com os cookies do aluno junto.

**Impacto.** Qualquer site que a pessoa visite pode ler os dados dela na sua API, se os cookies acompanharem o pedido.

**Como identificar.** Peça com uma origem inventada e veja se ela volta:

```bash
curl -sI -H 'Origin: https://forum.example' https://api.escola.example/api/avisos | grep -i access-control-allow-origin
```

No portal, esse comando não imprime nada. É o resultado certo.

| Configuração | Serve para |
| --- | --- |
| Sem cabeçalho | A maioria dos sites. Comece assim |
| Lista exata | A sua página em outro domínio |
| `*`, sem credenciais | Dado público de verdade, como um feriado |
| Repetir a origem recebida | Nada |

- [ ] A comparação é com o texto **inteiro**, e não com “termina em escola.example”
- [ ] `null` não está na lista
- [ ] `Allow-Credentials` só existe onde é indispensável
- [ ] Endereços de desenvolvimento não estão na lista de produção

> [!nao] Tratar CORS como tranca da API
>
> O `curl`, um aplicativo ou outro servidor ignoram o CORS. Quem protege o dado é a [autenticação e a autorização](/conceitos/autenticacao-e-autorizacao).

> [!atencao] “Termina em” é uma armadilha
>
> A regra “aceite o que termina em `escola.example`” também aceita `minhaescola.example`, que qualquer pessoa pode registrar. Se precisar aceitar subdomínios, exija o ponto antes do nome, e lembre que passa a confiar em **todos** eles.
