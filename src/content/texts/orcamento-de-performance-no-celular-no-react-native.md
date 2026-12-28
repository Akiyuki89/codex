> [!definicao]
>
> Um **orçamento de performance** é um limite combinado com antecedência: o pacote até tantos megabytes, a abertura até tantos segundos. Quem passa do limite precisa **decidir** algo, em vez de descobrir seis meses depois que ficou lento.

> [!analogia] A mesada em envelopes
>
> No começo do mês, o dinheiro vai para **envelopes**: mercado, transporte, passeio. Quer um lanche fora? Olha o envelope do passeio. Sem envelope, cada lanche parece pequeno, e o mês acaba no dia 20. Ninguém sabe apontar qual foi o lanche culpado, porque **nenhum** foi. Foram todos.

```animacao
envelopes-rn
```

## Por que fica lento

Ninguém deixa um aplicativo lento de propósito. Entra uma biblioteca de 60 KB, uma fonte, um pedido a mais na abertura. Cada mudança passa na revisão, porque é pequena. O orçamento é quem **soma**.

## O que limitar

| Envelope | Exemplo de limite | Onde se confere |
| --- | --- | --- |
| Pacote JavaScript | 4 MB de `.hbc` | Em cada mudança, no robô |
| Imagens e fontes | 3 MB | Em cada mudança, no robô |
| Abertura a frio até poder tocar | 3 segundos | Aparelho fraco, a cada versão |
| Maior quadro ao rolar a lista | 50 ms | Aparelho fraco, a cada versão |
| Pedidos ao abrir a primeira tela | 3 | Revisão, com o painel Network |

São **exemplos**. O de 3 segundos segue a recomendação do Expo. Os outros dependem do seu aplicativo.

Para achar os seus: meça hoje, some uma folga pequena, de uns 10%, e escreva. Se o número de hoje já é ruim, o limite é ele mesmo, e só pode **descer**.

## O robô que confere

```json orcamento.json
{
  "pacoteMB": 4,
  "ativosMB": 3
}
```

```js scripts/orcamento.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const [pasta = 'dist', arquivoDeLimites = 'orcamento.json'] = process.argv.slice(2);
const limites = JSON.parse(readFileSync(arquivoDeLimites, 'utf8'));

const arquivos = readdirSync(pasta, { recursive: true })
  .map((nome) => join(pasta, nome))
  .filter((caminho) => statSync(caminho).isFile());

const somaMB = (lista) => lista.reduce((t, c) => t + statSync(c).size, 0) / 1024 / 1024;

const medido = {
  pacoteMB: somaMB(arquivos.filter((c) => c.endsWith('.hbc'))),
  ativosMB: somaMB(arquivos.filter((c) => c.startsWith(join(pasta, 'assets')))),
};

let estourou = medido.pacoteMB === 0;
if (estourou) console.log('Nenhum .hbc encontrado: exporte antes de conferir.');

for (const [nome, limite] of Object.entries(limites)) {
  const passou = medido[nome] > limite;
  estourou ||= passou;
  console.log(`${passou ? 'ESTOUROU' : 'ok'}  ${nome}: ${medido[nome].toFixed(2)} de ${limite}`);
}

process.exitCode = estourou ? 1 : 0;
```

```bash
npx expo export --platform android
node scripts/orcamento.mjs dist orcamento.json
```

Rodamos em dois pacotes de verdade, os do artigo sobre [analisar o pacote](/conceitos/analisar-o-pacote-javascript-no-react-native). O aplicativo pequeno passou:

```text Saída
ok  pacoteMB: 2.74 de 4
ok  ativosMB: 0.95 de 3
```

E o que importava os ícones pelo índice:

```text Saída
ok  pacoteMB: 3.09 de 4
ESTOUROU  ativosMB: 4.84 de 3
```

O script conta 1 MB como 1.024 × 1.024 bytes. Por isso o pacote de 2,87 MB do outro artigo aparece aqui com 2,74: é o mesmo arquivo.

A conferência do “nenhum `.hbc`” existe por um motivo. Sem ela, uma pasta vazia pesaria zero e passaria com louvor.

## Pôr na esteira

No servidor de integração, o robô exporta, confere e barra a mudança se o script falhar. São dois comandos a mais no que você já tem, em [CI de projeto Node](/conceitos/ci-de-projeto-node). Exporte uma plataforma só por mudança: o JavaScript das duas é quase o mesmo.

## Estourou. E agora?

```ramos
Três saídas, nesta ordem
O limite estourou
├── Cortar: a novidade cabe de um jeito mais leve?
├── Trocar: o que já existe pode sair?
└── Aumentar o limite: no mesmo pedido, com o motivo escrito
```

A terceira saída é **legítima**. Um mapa vale o que pesa, se a feira precisa dele. O que o orçamento garante é que alguém **decidiu**. A mudança em `orcamento.json` aparece na revisão, com nome e data. Para decisões maiores, use um [registro de decisões](/conceitos/registro-de-decisoes-no-react-native).

> [!nao] Limite sem dono
>
> “O aplicativo deve ser rápido” não é orçamento. Faltam o número, a condição e quem confere. Escreva: “abre em até 3 segundos, a frio, no modelo tal, em produção”.

> [!sim] Poucos envelopes
>
> Dois limites automáticos e dois medidos a cada versão já mudam o comportamento do time. Quinze limites viram barulho, e o time aprende a ignorar o robô.

> [!atencao] Tamanho não é tempo
>
> O pacote pode caber no limite e o aplicativo abrir devagar, por causa de uma conta no topo de um arquivo. O tamanho é o que dá para conferir **sempre**. O tempo é o que **importa**. Não troque um pelo outro.
