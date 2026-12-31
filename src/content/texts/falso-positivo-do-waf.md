> [!definicao]
>
> Um **alarme falso** (*falso positivo*) é um pedido **honesto** que o filtro tratou como ataque. Acontece com todo WAF. A resposta certa é uma **exceção estreita**: aquela regra, naquele caminho, e nada mais.

> [!analogia] O alarme do carro
>
> O alarme dispara quando passa um caminhão. Arrancar os fios resolve o barulho e deixa o carro **desprotegido**. O caminho é regular **só o sensor de vibração** e manter o da porta como estava.

```animacao
alarme-do-carro-cloudflare
```

## Onde costuma acontecer

| Lugar | Por que o filtro estranha |
| --- | --- |
| Editor de blog ou de e-mail | O texto contém HTML e trechos de código |
| Fórum de programação | Alguém cola um comando de banco no post |
| Campo de busca | Aspas, sinais e símbolos |
| Envio de JSON grande | Muitos símbolos seguidos |
| Importação de planilha | Fórmulas começando com `=` |

Repare: nesses lugares, o **conteúdo normal** se parece com ataque.

## O roteiro

**Do bloqueio à exceção**

```fluxo
Ache o evento pelo Ray ID, pelo caminho ou pela hora
Anote o nome e o número da regra
Confirme com o cliente o que ele estava fazendo
Escreva a exceção para aquela regra, caminho e método
Peça para ele repetir e olhe os eventos outra vez
```

## A exceção estreita e a larga

As regras gerenciadas têm um recurso próprio, o **exception**. Em dezembro de 2026, ele oferece três tamanhos:

| Tamanho | Efeito | Quando |
| --- | --- | --- |
| Uma ou mais **regras** | As outras seguem conferindo | Quase sempre |
| Um **conjunto** inteiro | Perde toda aquela família | Raro |
| **Tudo** o que falta | O caminho fica sem regras gerenciadas | Só em rota interna, já protegida por login |

A condição combina com a parte do site onde o erro ocorre:

```text a condição da exceção
http.host eq "exemplo.com.br" and http.request.uri.path eq "/blog/salvar" and http.request.method eq "POST"
```

Compare o estrago de cada escolha. O programa conta quantos pedidos ficam **sem conferência**:

```js alcance.mjs
const dia = [
  { caminho: "/blog/salvar", metodo: "POST", n: 40 },
  { caminho: "/blog/salvar", metodo: "GET", n: 60 },
  { caminho: "/blog", metodo: "GET", n: 9000 },
  { caminho: "/entrar", metodo: "POST", n: 700 },
  { caminho: "/contato", metodo: "POST", n: 200 },
];
const opcoes = {
  "desligar o conjunto": () => true,
  "exceção para /blog*": (p) => p.caminho.startsWith("/blog"),
  "exceção para POST /blog/salvar": (p) => p.caminho === "/blog/salvar" && p.metodo === "POST",
};
const total = dia.reduce((t, p) => t + p.n, 0);
for (const [nome, vale] of Object.entries(opcoes)) {
  const livres = dia.filter(vale).reduce((t, p) => t + p.n, 0);
  console.log(nome.padEnd(32), `${livres} de ${total} sem conferência`);
}
```

O resultado:

```text saída
desligar o conjunto              10000 de 10000 sem conferência
exceção para /blog*              9100 de 10000 sem conferência
exceção para POST /blog/salvar   40 de 10000 sem conferência
```

A terceira resolve o problema do editor e deixa o resto coberto. E, dentro desses 40, só **uma regra** é pulada.

## O caso da OWASP

Se o evento diz `949110: Inbound Anomaly Score Exceeded`, o bloqueio veio da **soma de pontos**, e não de uma regra só. Abra o evento: ele lista as regras que somaram. As saídas, da mais estreita à mais larga:

1. Exceção para a regra que mais pontuou, naquele caminho.
2. Limite de pontos mais folgado.
3. Nível de paranoia menor.

## E quando a regra é sua?

Aí não é exceção, é conserto. Leia a condição e pergunte o que ela pega **além** do que você queria. Trocar `contains "/admin"` por `starts_with(..., "/admin/")`, por exemplo, para de barrar o artigo `/blog/administracao-de-tempo`.

> [!nao] O outro lado também existe
>
> Um **falso negativo** é o ataque que passou. Ele não aparece nos eventos, porque nenhuma regra tocou nele. Por isso vale olhar também o Security Analytics e os logs do servidor.

> [!atencao] Exceção tem validade
>
> Escreva no nome da exceção o motivo e a data: `editor-blog 2026-12`. A cada três meses, veja se ainda é preciso. Uma pilha de exceções antigas, somadas, vira um WAF desligado que ninguém percebeu.
