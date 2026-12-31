> [!definicao]
>
> Um **registro curinga** (*wildcard*) tem o nome `*`. Ele responde por qualquer subdomínio que **não tenha registro próprio**.

> [!analogia] A caixa de correspondência "outros"
>
> O prédio tem uma caixa para cada morador. A carta de alguém sem caixa não volta: cai na caixa **"outros"**. Se um dia a pessoa ganha a caixa dela, as cartas passam a ir para lá.

```animacao
caixa-outros-cloudflare
```

## Criando

| Tipo | Nome | Conteúdo | Nuvem |
| --- | --- | --- | --- |
| A | `*` | `192.0.2.1` | Laranja |
| A | `blog` | `192.0.2.50` | Laranja |

Com essas duas linhas, `ana.exemplo.com.br`, `bia.exemplo.com.br` e `qualquer-coisa.exemplo.com.br` vão para o `192.0.2.1`. O `blog` tem registro próprio e vai para o `192.0.2.50`.

## Para que serve

- **Um endereço por cliente.** `padaria.sistema.com.br`, `mercado.sistema.com.br`. Cliente novo, zero DNS.
- **Um endereço por teste.** Cada versão em avaliação ganha o seu nome.
- **Não perder visita** de quem errou o subdomínio.

O servidor recebe todos no mesmo lugar e olha a etiqueta `Host` para saber quem é quem.

## A regra de quem ganha

Este programa imita a escolha, seguindo as regras da documentação:

```js curinga.js
const registros = {
  "*": "192.0.2.1",
  "blog": "192.0.2.50",
  "abc": "(só um TXT, sem endereço)",
};

function responder(nome) {
  const partes = nome.split(".");
  for (let i = 0; i < partes.length; i++) {
    const sufixo = partes.slice(i).join(".");
    if (sufixo in registros) return i === 0 ? registros[sufixo] : `nada: "${sufixo}" existe e bloqueia o curinga`;
  }
  return `${registros["*"]}  (pelo curinga)`;
}

for (const n of ["ana", "blog", "loja.ana", "abc", "x.abc"])
  console.log(n.padEnd(9), "→", responder(n));
```

```bash
node curinga.js
```

```text saída
ana       → 192.0.2.1  (pelo curinga)
blog      → 192.0.2.50
loja.ana  → 192.0.2.1  (pelo curinga)
abc       → (só um TXT, sem endereço)
x.abc     → nada: "abc" existe e bloqueia o curinga
```

As duas últimas linhas surpreendem. O nome `abc` tem um `TXT` e nenhum endereço. Mesmo assim ele **existe**, e o curinga não fala por ele nem por quem está embaixo dele.

É a causa de um defeito clássico: você cria um `TXT` de verificação em `loja`, e o site `loja.exemplo.com.br`, que funcionava pelo curinga, some.

## Onde o asterisco pode ficar

| Nome do registro | Funciona? |
| --- | --- |
| `*` | Sim |
| `*.www` | Sim, para `qualquer.www.exemplo.com.br` |
| `api.*` | Não. O asterisco vira uma letra comum |
| `*.*` | Não. Só o primeiro é curinga |

## O cadeado

O DNS curinga cobre vários andares, como `x.y.exemplo.com.br`. O certificado grátis cobre **um andar**. Quem abrir o segundo andar verá um erro de segurança. Para cobrir mais, há os [certificados avançados](/conceitos/certificados-avancados-na-cloudflare).

Se os seus clientes querem usar o domínio **deles**, o caminho é outro: [SSL for SaaS](/conceitos/ssl-for-saas).

> [!sim] Trate o nome desconhecido no servidor
>
> Chegou `asdf.exemplo.com.br` e esse cliente não existe? Responda 404. Sem isso, cada endereço inventado mostra uma cópia do seu site, e os buscadores não gostam.

> [!nao] Curinga cinza com o IP do servidor
>
> Qualquer nome digitado revela o endereço verdadeiro. Use laranja.

> [!atencao] Pages não aceita curinga
>
> Projetos no Cloudflare Pages não têm domínio curinga. Em Workers, uma [rota](/conceitos/dominios-e-rotas-de-workers) com asterisco resolve.
