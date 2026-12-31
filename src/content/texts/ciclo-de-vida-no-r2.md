> [!definicao]
>
> O **ciclo de vida** é uma lista de regras do balde: "depois de 90 dias, apague" ou "depois de 30 dias, mude para a classe mais barata". A **classe** diz como o arquivo é cobrado. E a **trava** (*bucket lock*) faz o contrário da limpeza: **proíbe** apagar antes da hora.

> [!analogia] O arquivo morto da contabilidade
>
> Este ano, as notas ficam na gaveta ao lado da mesa. Depois vão para caixas no porão: ocupam um lugar barato, e buscar uma dá trabalho. Passado o prazo da lei, vão para o triturador. E há uma etiqueta vermelha: **"não destruir antes de 2031"**.

```animacao
arquivo-morto-cloudflare
```

## As duas classes

| | Padrão (*Standard*) | Acesso raro (*Infrequent Access*) |
| --- | --- | --- |
| Guardar 1 GB por mês | US$ 0,0185 | US$ 0,01 |
| Ler | US$ 0,36 por milhão | US$ 0,90 por milhão **+ US$ 0,01 por GB** |
| Gravar | US$ 4,50 por milhão | US$ 9,00 por milhão |
| Tempo mínimo cobrado | Nenhum | **30 dias** |
| Cota grátis | Sim | Não |

Valores de **dezembro de 2026**. Leia a segunda coluna com atenção: guardar é mais barato, e mexer é mais caro.

## Vale a pena mudar de classe?

Depende de quantas vezes o arquivo é lido **inteiro** por mês. A conta para 1 TB em 10 mil arquivos:

```js conta.mjs
const GB = 1000, ARQUIVOS = 10_000;
const padrao = (vezes) => GB * 0.0185 + (ARQUIVOS * vezes / 1e6) * 0.36;
const raro = (vezes) => GB * 0.01 + GB * vezes * 0.01 + (ARQUIVOS * vezes / 1e6) * 0.9;
console.log("lido por mês   padrão    raro");
for (const v of [0, 0.5, 1, 3]) console.log(`${String(v).padEnd(4)} vez(es)  US$ ${padrao(v).toFixed(2)}  US$ ${raro(v).toFixed(2)}`);
```

```text sem contar a cota grátis
lido por mês   padrão    raro
0    vez(es)  US$ 18.50  US$ 10.00
0.5  vez(es)  US$ 18.50  US$ 15.00
1    vez(es)  US$ 18.50  US$ 20.01
3    vez(es)  US$ 18.51  US$ 40.03
```

A troca compensa até perto de **uma leitura completa por mês**. Backup, sim. Foto do catálogo, não.

## Criar as regras

```bash
npx wrangler r2 bucket lifecycle add arquivos limpa-entrada entrada/ --expire-days 1
npx wrangler r2 bucket lifecycle add arquivos esfria-notas notas/ --ia-transition-days 60
npx wrangler r2 bucket lifecycle add arquivos fim-dos-logs logs/ --expire-days 90
```

O formato é: balde, nome da regra, prefixo e ação. No painel, fica em **Settings** → **Object Lifecycle Rules**. Um balde aceita até 1.000 regras.

O programa abaixo **imita** a decisão, para você testar as regras no papel antes de ligar:

```js regras.mjs
const regras = [
  { prefixo: "entrada/", apagar: 1 },
  { prefixo: "notas/", mudar: 60 },
  { prefixo: "logs/", apagar: 90 },
];
function destino(nome, idade) {
  const minhas = regras.filter((r) => nome.startsWith(r.prefixo));
  if (minhas.some((r) => r.apagar && idade >= r.apagar)) return "apagar";       // apagar ganha de mudar
  if (minhas.some((r) => r.mudar && idade >= r.mudar)) return "acesso raro";
  return "fica como está";
}
for (const [nome, idade] of [["entrada/foto.png", 2], ["notas/2026/11.pdf", 75], ["logs/hoje.json", 0], ["logs/setembro.json", 100], ["Logs/antigo.json", 400]])
  console.log(nome.padEnd(20), String(idade).padStart(3), "dias ->", destino(nome, idade));
```

```text o que aconteceria com cinco arquivos
entrada/foto.png       2 dias -> apagar
notas/2026/11.pdf     75 dias -> acesso raro
logs/hoje.json         0 dias -> fica como está
logs/setembro.json   100 dias -> apagar
Logs/antigo.json     400 dias -> fica como está
```

O último escapou por causa do **L maiúsculo**. O prefixo precisa ser idêntico.

## A trava

```bash
npx wrangler r2 bucket lock add backups guarda-90-dias "" --retention-days 90
```

As aspas vazias querem dizer "todos os arquivos". Durante 90 dias, ninguém apaga nem troca nada ali, nem por engano, nem com uma chave de acesso roubada. É uma das defesas de um [backup que resiste a ransomware](/conceitos/backup-que-resiste-a-ransomware).

```ramos
Qual regra usar?
Pergunte o que assusta mais
O balde enche de coisa velha -> ciclo de vida, apagar
Guardo muito e leio quase nunca -> ciclo de vida, mudar de classe
Alguém pode apagar o que não deve -> trava
A lei manda guardar 5 anos -> trava, e depois ciclo de vida
```

## Quando acontece

A limpeza não é na hora. Pela documentação, o arquivo sai **em até 24 horas** depois do vencimento, e deixa de ser cobrado quando sai. Uma regra nova pode levar mais tempo para passar por arquivos que já existiam.

> [!nao] Uma regra já vem pronta
>
> Todo balde nasce com uma regra que apaga, depois de sete dias, os [envios em partes](/conceitos/envio-em-partes-no-r2) que ninguém terminou. Não a remova sem pôr outra no lugar.

> [!atencao] Teste com um prefixo de mentira
>
> Não existe lixeira no R2, e a regra apaga sem perguntar. Crie primeiro a regra para `teste/`, espere um dia e confira. Só depois aponte para a pasta de verdade.
