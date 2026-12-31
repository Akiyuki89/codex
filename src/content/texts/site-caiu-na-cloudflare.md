> [!definicao]
>
> Entre o visitante e o seu servidor há várias peças. Quando algo para, o segredo é **descobrir qual peça** antes de mexer em qualquer coisa. Esta receita dá a ordem das perguntas e o que fazer com cada resposta.

> [!analogia] O carro que não pega
>
> O mecânico não troca o motor na primeira tentativa. Ele vira a chave e **escuta**. O painel acendeu? É bateria ou não é? O motor gira e não pega? É combustível ou faísca. Cada teste elimina **metade do carro**. Quem troca peça no chute gasta a tarde e a carteira.

```animacao
carro-que-nao-pega-cloudflare
```

## As três perguntas

```ramos
De quem é o problema?
Abre no celular, pelo 4G -> só a sua rede ou o seu navegador
Não abre, e nem o nome é encontrado -> DNS ou domínio vencido
Erro com a página da Cloudflare, 520 a 526 -> o seu servidor
Erro 500 com a cara do seu site -> o seu programa
Erro 1033 -> o túnel parou
Tudo falha, e outros sites grandes também -> veja o status da Cloudflare
```

## O teste que separa a frente dos fundos

Peça a mesma página por dois caminhos: **pela Cloudflare** e **direto na origem**. Este script compara os dois:

```js onde.mjs
const [frente, origem] = process.argv.slice(2);

async function testa(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(1500), redirect: "manual" });
    return { codigo: r.status, borda: r.headers.has("cf-ray") };
  } catch (e) {
    return { codigo: 0, motivo: e.name === "TimeoutError" ? "demorou demais" : "não conectou" };
  }
}

const [f, o] = await Promise.all([testa(frente), testa(origem)]);
const mostra = (r) => r.codigo || r.motivo;
console.log(`frente: ${mostra(f)} | origem: ${mostra(o)}`);

const boa = (r) => r.codigo > 0 && r.codigo < 500;
if (boa(f) && boa(o)) console.log("-> no ar; o problema é de quem reclamou, ou é de vez em quando");
else if (!boa(o) && o.codigo === 0) console.log("-> servidor parado ou firewall: entre por SSH");
else if (!boa(o)) console.log("-> o programa está de pé e com erro: olhe o log dele");
else if (f.borda) console.log("-> origem boa, borda reclama: SSL, regra, Worker ou IP errado no DNS");
else console.log("-> a borda nem respondeu: DNS ou status da Cloudflare");
```

Montei cinco situações com servidores locais, fazendo os papéis da frente e da origem:

```text imitação local de cinco quedas
## tudo bem
frente: 200 | origem: 200
-> no ar; o problema é de quem reclamou, ou é de vez em quando
## servidor desligado
frente: 521 | origem: não conectou
-> servidor parado ou firewall: entre por SSH
## programa com defeito
frente: 500 | origem: 500
-> o programa está de pé e com erro: olhe o log dele
## certificado trocado
frente: 526 | origem: 200
-> origem boa, borda reclama: SSL, regra, Worker ou IP errado no DNS
## borda muda
frente: não conectou | origem: 200
-> a borda nem respondeu: DNS ou status da Cloudflare
```

No seu caso, a origem é testada de dentro do servidor, com `curl -I http://localhost:8080`. Ou de fora, com `curl --resolve`, se o firewall permitir o seu IP.

## Caiu depois de uma mudança?

Quase sempre, sim. Olhe nesta ordem:

1. O **último deploy**: [volte atrás](/conceitos/voltar-atras-em-workers) primeiro e investigue depois.
2. O **registro de mudanças** da conta: alguém mexeu numa regra ou no DNS? Está na [auditoria](/conceitos/auditoria-na-cloudflare).
3. **Datas**: domínio, certificado ou cartão vencido.

## É a Cloudflare?

Acontece. Confira em `cloudflarestatus.com`. Se for, o que ajuda:

- **Avise** os clientes por um canal que não dependa do site.
- **Não troque o DNS** no susto. A troca demora, e a volta demora outra vez.
- Anote o Ray ID e a hora, para o atendimento.

## Os botões de emergência

| Botão | O que faz | O risco |
| --- | --- | --- |
| Development Mode | Pula o cache por 3 horas | O servidor recebe tudo |
| Nuvem cinza em um registro | Tira a Cloudflare daquele nome | Expõe o IP |
| Pause Cloudflare on Site | Tira a Cloudflare do site todo, em até 5 minutos | Sem WAF, sem cache, sem certificado da borda |
| Under Attack Mode | Desafia todo visitante | Quebra API e aplicativo |

O *Pause* fica em **Overview, Advanced Actions**. Ele só funciona se a origem tiver **certificado público válido** e aceitar visitas diretas. Se você fechou o firewall para todos menos a Cloudflare, pausar **derruba** o site de vez. E o certificado de origem da Cloudflare não vale para o navegador.

## Durante a queda

**Cabeça fria**

```fluxo
Uma pessoa mexe, outra avisa os clientes
Uma mudança por vez, com a hora anotada
Voltou? Espere quinze minutos antes de comemorar
No dia seguinte, escrevam o que houve, sem culpados
```

> [!nao] Prepare antes
>
> Deixe escritos, **fora do site**: o IP da origem, quem tem acesso ao registrador, o telefone da hospedagem e o comando de voltar a versão. Na hora da queda, ninguém lembra. Um [aviso](/conceitos/avisos-da-cloudflare) de saúde também conta antes do cliente.

> [!atencao] Escute antes de trocar peça
>
> É só comigo? É a frente ou o fundo? O que mudou? Três respostas e você sabe onde pôr a mão.
