> [!definicao]
>
> O **Pulumi** também transforma configuração em código, como o Terraform. A diferença é a **linguagem**: em vez de aprender uma nova, você usa JavaScript, TypeScript, Python, Go, .NET, Java ou YAML. Ele compara o que o código pede com o que existe e aplica a diferença.

> [!analogia] A máquina de bordar
>
> Bordar à mão uma flor em quarenta camisas leva dias, e nenhuma sai igual. Na máquina, você **programa a flor uma vez** e manda repetir, mudando só o nome no bolso. O código do Pulumi é o programa da máquina.

```animacao
maquina-de-bordar-cloudflare
```

## O programa

Três endereços do mesmo domínio, sem repetir o bloco três vezes:

```js index.js
const pulumi = require("@pulumi/pulumi");
const cloudflare = require("@pulumi/cloudflare");

const config = new pulumi.Config();
const zoneId = config.require("zoneId");

const enderecos = {
  www: { ip: "203.0.113.10", nuvem: true },
  api: { ip: "203.0.113.20", nuvem: true },
  ftp: { ip: "203.0.113.30", nuvem: false },
};

const registros = Object.entries(enderecos).map(
  ([nome, { ip, nuvem }]) =>
    new cloudflare.DnsRecord(nome, {
      zoneId,
      name: `${nome}.exemplo.com.br`,
      type: "A",
      content: ip,
      ttl: nuvem ? 1 : 300,
      proxied: nuvem,
    }),
);

exports.nomes = registros.map((r) => r.name);
```

`new cloudflare.DnsRecord(...)` não cria nada na hora. Ele **declara** que o registro deve existir.

## Testar sem conta

Aqui está a grande vantagem de usar uma linguagem comum: dá para **testar**. O Pulumi tem um modo de imitação, em que cada recurso é só anotado. Rodei com as bibliotecas verdadeiras (`@pulumi/cloudflare` 6.25.0), sem conta e sem o programa `pulumi`:

```js teste.js
const assert = require("node:assert/strict");
const pulumi = require("@pulumi/pulumi");

const criados = [];
pulumi.runtime.setAllConfig({ "infra:zoneId": "zona-de-mentira" });
pulumi.runtime.setMocks({
  newResource: (r) => (criados.push(r), { id: `${r.name}-id`, state: r.inputs }),
  call: (c) => c.inputs,
}, "infra", "teste");

require("./index.js");

pulumi.runtime.disconnect().then(() => {
  for (const { name, inputs } of criados) {
    console.log(name.padEnd(4), inputs.content, inputs.proxied ? "laranja" : "cinza");
  }
  const expostos = criados.filter((r) => !r.inputs.proxied).map((r) => r.name);
  assert.deepEqual(expostos, ["ftp"], "só o ftp pode ficar com a nuvem cinza");
  console.log("ok: só o ftp mostra o IP");
});
```

```text teste da infraestrutura
www  203.0.113.10 laranja
api  203.0.113.20 laranja
ftp  203.0.113.30 cinza
ok: só o ftp mostra o IP
```

O teste protege uma **decisão**: ninguém tira a nuvem laranja da API sem alguém perceber.

## O ciclo de verdade

Com o programa `pulumi` instalado e um token no ambiente, segundo a documentação:

```bash
pulumi new javascript --name infra --yes
npm install @pulumi/cloudflare
pulumi config set zoneId SEU_ID
pulumi preview    # mostra a diferença
pulumi up         # aplica, depois de confirmar
pulumi destroy    # apaga o que este projeto criou
```

O **stack** é uma cópia do projeto com a própria configuração: um para teste, outro para produção. O estado fica no Pulumi Cloud, que tem plano individual gratuito, ou num lugar seu.

> [!nao] Segredo na configuração
>
> Use `pulumi config set --secret`. Sem o `--secret`, o valor vai em texto puro para um arquivo que costuma ir para o Git.

## Terraform ou Pulumi?

```ramos
O que pesa mais?
A equipe cuida de servidores e já conhece HCL -> Terraform
A equipe escreve TypeScript o dia todo -> Pulumi
Muitos exemplos prontos na internet -> Terraform
Muita repetição com pequenas diferenças -> Pulumi
Só um Worker e suas ligações -> wrangler.jsonc resolve
```

Os dois falam com a mesma API, e o resultado é igual. O que **não** dá certo é usar os dois no mesmo recurso, ou o Pulumi e o painel: um desfaz o outro.

O último galho merece atenção. Para publicar um Worker, o arquivo do Wrangler já é infraestrutura como código. Guarde o Pulumi para o que está em volta: DNS, regras, túneis e políticas.

> [!nao] Poder demais
>
> Uma linguagem completa permite buscar dados na internet, sortear nomes e ler a hora no meio do programa. Aí o resultado muda a cada execução, e a prévia deixa de valer. Mantenha o código **previsível**: mesma entrada, mesmo resultado.

> [!atencao] Código comum, cuidado comum
>
> Teste, revisão e Git valem para a infraestrutura do mesmo jeito que valem para o resto.
