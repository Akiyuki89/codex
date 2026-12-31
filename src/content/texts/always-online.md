> [!definicao]
>
> O **Always Online** mostra uma **cópia antiga** da página quando o seu servidor está inacessível e a borda não tem nada guardado. A cópia vem do **Internet Archive**, a biblioteca que fotografa a internet. Um aviso no topo conta ao visitante que aquilo é um arquivo.

> [!analogia] A foto do cardápio
>
> O restaurante fechou por falta de luz. Na porta, alguém colou **uma foto do cardápio** da semana passada. Dá para ler os pratos e o telefone. Não dá para **pedir comida**. Ainda assim, é melhor que uma porta sem recado.

```animacao
foto-do-cardapio-cloudflare
```

## O caminho de uma visita

**O servidor não responde**

```fluxo
O visitante pede uma página
A borda não consegue falar com o servidor
Procura uma cópia no próprio cache
Sem cópia, consulta o Internet Archive
Mostra a versão arquivada, com o aviso no topo
Sem versão arquivada, aparece o erro
```

O visitante pode clicar para tentar o site de verdade outra vez.

## O que entra na coleção

A Cloudflare informa ao Internet Archive o seu domínio e as páginas **mais visitadas** nas últimas horas. A frequência depende do plano, em dezembro de 2026:

| Plano | De quanto em quanto tempo |
| --- | --- |
| Free | 30 dias |
| Pro | 15 dias |
| Business e Enterprise | 5 dias |

No Free, a cópia mostrada pode ter **um mês**.

## Quando ele não entra

```ramos
O servidor teve um problema. Aparece a cópia?
Veja o que ele respondeu
Não respondeu, recusou ou demorou demais -> sim, se houver cópia
Respondeu com erro 500 -> não; ele está vivo, só está com defeito
O endereço nunca foi muito visitado -> não há cópia
É uma chamada de API -> não use este recurso
```

A segunda linha é a que mais surpreende. Um programa quebrado que devolve 500 **não** aciona o Always Online.

## A mesma ideia, em miniatura

Um proxy local que guarda a última página boa e a mostra quando a origem some. É uma **imitação**, com o cache no lugar do Internet Archive:

```js origem.mjs
import http from "node:http";
http.createServer((req, res) => {
  if (req.url === "/desligar") { res.end(); process.exit(); }
  if (req.url === "/quebrado") { res.statusCode = 500; return res.end("erro no programa"); }
  res.end("cardápio de hoje");
}).listen(5011, "127.0.0.1");
```

```js guarda.mjs
import http from "node:http";
const arquivo = new Map();
http.createServer(async (req, res) => {
  try {
    const r = await fetch("http://127.0.0.1:5011" + req.url);
    const texto = await r.text();
    if (r.ok) arquivo.set(req.url, texto);
    res.statusCode = r.status;
    res.end(texto + "\n");
  } catch {
    const copia = arquivo.get(req.url);
    res.statusCode = copia ? 200 : 521;
    res.end(copia ? `[cópia arquivada] ${copia}\n` : "servidor fora do ar\n");
  }
}).listen(5012, "127.0.0.1");
```

```text com o servidor de pé e depois desligado
/         cardápio de hoje
/quebrado erro no programa
-- desligado
/         [cópia arquivada] cardápio de hoje
/contato  servidor fora do ar
```

`/contato` nunca tinha sido visitado, então não havia cópia. E `/quebrado` mostrou o erro, porque o servidor estava de pé.

## Ligando

No painel do domínio, em **Caching > Configuration**, ligue **Always Online**. Existe em todos os planos. Ao ligar, você aceita que o Internet Archive copie as páginas públicas do seu site.

Para funcionar:

- não bloqueie robôs verificados nem os IPs do Internet Archive nas suas regras;
- espere alguns dias depois de adicionar o domínio;
- não use junto com regras que reescrevem endereços sem testar.

## Conflito com o cache velho

Há outra defesa parecida: o cabeçalho [`stale-if-error`](/conceitos/stale-while-revalidate-na-cloudflare), que deixa a borda usar uma cópia **vencida** quando a origem falha. Com o Always Online **ligado**, esse cabeçalho é ignorado. Escolha um dos dois.

| | Always Online | `stale-if-error` |
| --- | --- | --- |
| Idade da cópia | Dias ou semanas | Minutos ou horas |
| Trabalho | Um botão | Definir cabeçalhos |
| Cobre erro 500 | Não | Sim |

Para quem controla os cabeçalhos, a segunda opção costuma ser melhor.

> [!nao] Preço e estoque de um mês atrás
>
> Uma loja que mostra o preço antigo cria briga no atendimento. Para loja, prefira uma [página de erro sua](/conceitos/paginas-de-erro-proprias), com o telefone e a hora prevista de volta.

> [!atencao] Não é cópia de segurança
>
> O Internet Archive guarda o que o visitante **vê**, de algumas páginas. Seu banco, seus arquivos e seu código não estão lá. A cópia de segurança continua sendo tarefa sua.
