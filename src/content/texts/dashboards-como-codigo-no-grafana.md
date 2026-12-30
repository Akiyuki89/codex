> [!definicao]
>
> **Dashboard como código** (*dashboards as code*) é escrever o dashboard em um arquivo, guardar no Git e publicar por uma esteira, em vez de montar com o mouse. O arquivo pode ser o próprio **JSON** ou um **programa** que gera o JSON.

> [!analogia] O molde do biscoito
>
> Dá para recortar trinta estrelas à mão. Cada uma sai um pouco diferente, e mudar o tamanho é recortar tudo de novo. Com um **molde**, todas saem iguais. Mudou o molde, a próxima fornada inteira muda.

```animacao
molde-do-biscoito
```

## Três degraus

| Degrau | Como é | Bom até |
| --- | --- | --- |
| **JSON no Git** | exporta da tela e guarda | poucos dashboards |
| **Programa que gera** | funções e repetição | dezenas parecidos |
| **Sincronizado** | Git Sync ou esteira | equipe inteira |

Comece no primeiro. Ele já dá histórico, revisão e volta atrás.

O defeito do JSON é o tamanho: um dashboard de dez painéis passa fácil de mil linhas, quase todas com valores padrão. Na revisão, ninguém acha a linha que importa.

## Escrever com um programa

O **Foundation SDK** é a biblioteca oficial. Em TypeScript ou JavaScript:

```bash
npm install @grafana/grafana-foundation-sdk
```

Primeiro, os blocos da casa. Aqui mora o padrão: unidade, cor, limites.

```js blocos.mjs
import stat from '@grafana/grafana-foundation-sdk/stat';
import linha from '@grafana/grafana-foundation-sdk/timeseries';
import prometheus from '@grafana/grafana-foundation-sdk/prometheus';

const consulta = (expr, legenda) =>
  new prometheus.DataqueryBuilder().expr(expr).legendFormat(legenda);

export const taxa = (titulo, metrica) =>
  new stat.PanelBuilder()
    .title(titulo)
    .unit('reqps')
    .withTarget(consulta(`sum(rate(${metrica}[$__rate_interval]))`));

export const falhas = (titulo, metrica) =>
  new linha.PanelBuilder()
    .title(titulo)
    .unit('percentunit')
    .min(0)
    .withTarget(consulta(
      `sum by (instance) (rate(${metrica}{status=~"5.."}[$__rate_interval]))
       / sum by (instance) (rate(${metrica}[$__rate_interval]))`,
      '{{instance}}',
    ));
```

Depois, os dashboards. Um para cada serviço da lista:

```js gerar.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import painel from '@grafana/grafana-foundation-sdk/dashboard';
import { taxa, falhas } from './blocos.mjs';

const servicos = [
  { uid: 'pedidos', nome: 'Pedidos', metrica: 'http_requests_total' },
  { uid: 'pagamentos', nome: 'Pagamentos', metrica: 'pagamentos_requests_total' },
  { uid: 'entregas', nome: 'Entregas', metrica: 'entregas_requests_total' },
];

mkdirSync('dashboards', { recursive: true });
for (const { uid, nome, metrica } of servicos) {
  const pagina = new painel.DashboardBuilder(nome)
    .uid(uid)
    .tags(['gerado'])
    .withPanel(taxa('Acessos por segundo', metrica))
    .withPanel(falhas('Pedidos que falham', metrica))
    .build();
  writeFileSync(`dashboards/${uid}.json`, JSON.stringify(pagina, null, 2));
}
```

```bash
node gerar.mjs
wc -l gerar.mjs blocos.mjs dashboards/*.json
```

```text saída
  20 gerar.mjs
  23 blocos.mjs
  89 dashboards/entregas.json
  89 dashboards/pagamentos.json
  89 dashboards/pedidos.json
 310 total
```

O programa é menor do que **um** dos arquivos que ele gera. O quarto serviço custa uma linha.

## Testar

Aqui está o ganho que o mouse não dá. Um teste lê os arquivos e barra o descuido:

```js confere.mjs
import { readdirSync, readFileSync } from 'node:fs';

let erros = 0;
for (const arquivo of readdirSync('dashboards')) {
  const { panels } = JSON.parse(readFileSync(`dashboards/${arquivo}`));
  for (const p of panels) {
    if (!p.title) { console.log(`${arquivo}: painel sem título`); erros++; }
    if (!p.fieldConfig?.defaults?.unit) {
      console.log(`${arquivo}: "${p.title}" sem unidade`); erros++;
    }
  }
}
console.log(erros ? `${erros} problema(s)` : 'tudo certo');
process.exit(erros ? 1 : 0);
```

O resultado:

```text saída
tudo certo
```

Agora alguém apaga a linha `.unit('reqps')` do bloco:

```text saída
entregas.json: "Acessos por segundo" sem unidade
pagamentos.json: "Acessos por segundo" sem unidade
pedidos.json: "Acessos por segundo" sem unidade
3 problema(s)
```

A esteira para ali, antes de chegar ao Grafana.

## Publicar

**1. Provisionamento.** Os arquivos vão para a pasta que o Grafana lê. É o mais simples, e foi como estes entraram:

```text saída
Gerados / Entregas
Gerados / Pagamentos
Gerados / Pedidos
```

**2. Git Sync.** Desde a versão 13, o Grafana conecta uma pasta a um repositório, em **Administration**, **Provisioning**. Funciona nos **dois sentidos**: o que muda no Git aparece no Grafana, e quem salva pela tela cria um *commit* ou um *pull request*. É a melhor opção para equipes que gostam da tela e querem histórico. Lê **JSON**, e não o seu programa: a esteira gera os arquivos e os envia.

**3. Uma chamada na esteira.** A linha de comando oficial, a `gcx`, envia e baixa dashboards. O [Terraform](/conceitos/grafana-com-terraform) também serve, principalmente se já cuida do resto.

Escolha **uma**. Dois donos para o mesmo dashboard brigam para sempre.

## E o Grafonnet?

Muitos projetos usam **Jsonnet**, com a biblioteca Grafonnet. Continua funcionando, e várias coleções prontas, os *mixins*, são escritas assim. Para começar hoje, uma linguagem que a equipe já conhece é mais fácil.

> [!nao] Gerar tudo
>
> Um dashboard único, que muda toda semana, dá mais trabalho no código do que na tela. Gere os que **se repetem**.

> [!atencao] Desenhe na tela, copie para o código
>
> Ache a opção certa com o mouse, olhe o *JSON model* e só então escreva a linha no bloco. É mais rápido do que decorar os nomes.
