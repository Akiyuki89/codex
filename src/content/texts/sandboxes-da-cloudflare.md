> [!definicao]
>
> Uma **sandbox** (caixa de areia) é um lugar isolado para rodar código em que você **não confia**: o que um modelo de IA escreveu, o plugin de um cliente, o exercício de um aluno. O código roda, e não alcança a memória, os dados nem as senhas do seu sistema.

> [!analogia] A sala de visitas do quartel
>
> O visitante entra numa sala com mesa, cadeira e **sem janela para o pátio**. Só leva o que o guarda entregar. Se precisa de um documento, pede, e o guarda busca a cópia permitida. O guarda não discute se a visita é boa pessoa: a sala é igual para todos.

```animacao
sala-de-visitas-do-quartel-cloudflare
```

## Dois tipos de cercado

| | Dynamic Workers | Container |
| --- | --- | --- |
| O que roda | JavaScript, Python, WebAssembly | Um Linux inteiro |
| Liga em | Milissegundos | Segundos |
| Tem arquivos e terminal | Não | Sim |
| Bom para | Fórmulas, plugins, código curto de IA | Agentes que programam, projetos completos |

Os dois pedem o plano pago, segundo a documentação de dezembro de 2026.

## Um Worker criado na hora

Este Worker recebe um código em texto e o roda no cercado. Ele funciona no computador, com o Wrangler:

```js index.js
export default {
  async fetch(request, env) {
    const codigo = await request.text();

    const cercado = env.CERCADO.load({
      compatibilityDate: "2026-12-01",
      mainModule: "codigo.js",
      modules: { "codigo.js": `export default { async fetch(request, env) {
        try { return Response.json({ ok: await (async () => { ${codigo} })() }); }
        catch (e) { return Response.json({ erro: e.message }); }
      } }` },
      env: { PRECO: 40 },                                     // só isto ele enxerga
      globalOutbound: null,                                   // sem internet
      limits: { cpuMs: 50 },
    });

    return cercado.getEntrypoint().fetch(new Request("http://cercado/"));
  },
};
```

```json wrangler.jsonc
{
  "name": "calculadora",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "vars": { "SENHA_DO_BANCO": "valor-de-mentira" },
  "worker_loaders": [{ "binding": "CERCADO" }]
}
```

```text quatro códigos: uma conta, uma espiada, uma saída e um erro
{"ok":120}
{"ok":["PRECO"]}
{"erro":"This worker is not permitted to access the internet via global functions like fetch().
{"erro":"naoExiste is not defined"}
```

A senha do banco está no Worker, e o código do cercado nem sabe que ela existe. A tentativa de sair para a internet foi barrada.

## As quatro cercas

| Cerca | No Dynamic Worker | No Container |
| --- | --- | --- |
| Internet | `globalOutbound: null` | `enableInternet: false` |
| O que ele enxerga | Só o que está em `env` | Só o que você pôs no disco e nas variáveis |
| Tempo | `limits` | Tempo máximo do comando e parada por inatividade |
| Dono | Um por pessoa ou tarefa | Um por pessoa ou tarefa |

A última é a mais esquecida. Dentro de um mesmo cercado, **tudo é compartilhado**. Duas pessoas no mesmo contêiner leem os arquivos uma da outra, mesmo com usuários Linux diferentes.

## Ele precisa de uma senha. E agora?

Não ponha a senha lá dentro. Qualquer biblioteca que o código carregue pode ler variáveis e arquivos. Em vez disso, entregue uma **função** que faz o trabalho do lado de fora:

**O segredo fica com o guarda**

```fluxo
O código do cercado chama env.CLIMA.previsao("Recife")
O pedido sai do cercado e chega ao seu Worker
O Worker confere se aquilo é permitido
O Worker chama a API com a chave e devolve só a previsão
```

Assim o código usa o serviço sem nunca ver a chave. E o seu lado pode recusar o que não faz sentido.

```ramos
O que este código pode fazer?
Comece do zero e vá abrindo
Só calcular -> sem internet e sem env
Ler um dado da pessoa -> uma função que devolve só aquele dado
Chamar uma API -> uma função do seu Worker, com lista do que é permitido
Instalar pacotes e rodar testes -> Container, com saída só para os endereços certos
```

## O resultado também é desconhecido

O que volta do cercado foi escrito por alguém em quem você não confia. Confira tamanho e formato, e mostre como **texto**, nunca como HTML.

> [!nao] Quanto custa criar Workers na hora
>
> Em dezembro de 2026, o plano pago inclui mil Dynamic Workers únicos por mês, e cada um além disso custa US$ 0,002 por dia, fora pedidos e processador. Rodar o **mesmo código com o mesmo id** conta como um só: use `get(id, ...)` quando ele se repete.

> [!atencao] Nunca use eval no seu Worker
>
> Um `eval` ou um `new Function` roda o código **dentro** do seu programa, com todas as suas chaves à mão. O runtime do Workers já bloqueia os dois por padrão. Se você se pegou procurando um jeito de contornar, é aqui que deveria estar.
