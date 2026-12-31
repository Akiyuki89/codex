> [!definicao]
>
> **Ponto único de falha** é qualquer peça que, sozinha, para o sistema todo. **Redundância** é ter mais de uma, para que a queda de uma seja só um aviso.

> [!analogia] A chave da casa
>
> Uma família de quatro com **uma** chave. No dia em que ela cai no bueiro, os quatro dormem fora. Fazer uma cópia resolve, desde que ela não fique no **mesmo chaveiro**. E desde que alguém tenha girado a cópia na porta pelo menos uma vez.

```animacao
chave-da-casa-arq
```

## Quanto uma cópia ajuda

Peças em **sequência** multiplicam o risco. Peças **lado a lado** fazem o contrário: só dá problema se todas caírem juntas.

```js copias.mjs
const p = 0.99; // cada servidor fica no ar 99% do tempo
for (const n of [1, 2, 3]) {
  const noAr = 1 - (1 - p) ** n;
  const minutosFora = (1 - noAr) * 365 * 24 * 60;
  console.log(`${n} cópia(s): ${(noAr * 100).toFixed(4)}%  fora do ar ${minutosFora.toFixed(1)} min por ano`);
}
```

O resultado:

```text saída
1 cópia(s): 99.0000%  fora do ar 5256.0 min por ano
2 cópia(s): 99.9900%  fora do ar 52.6 min por ano
3 cópia(s): 99.9999%  fora do ar 0.5 min por ano
```

De três dias e meio para menos de uma hora com a segunda cópia. Mas a conta tem uma condição escondida: as cópias precisam cair por **motivos diferentes**.

## O mesmo chaveiro

| As duas cópias dividem | O que derruba as duas |
| --- | --- |
| O mesmo computador | A fonte dele |
| O mesmo prédio | A energia do bairro |
| O mesmo banco de dados | O banco |
| A mesma versão do programa | O defeito que acabou de ser publicado |
| A mesma senha ou certificado | O dia do vencimento |

A última linha é a campeã das surpresas. Dez servidores em três países, e um **certificado vencido** para todos.

## Dois jeitos de ter cópia

```ramos
Como as cópias trabalham?
Todas atendem ao mesmo tempo -> Ativo-ativo: usa bem o dinheiro, e a troca é imediata
Uma atende e outra espera -> Ativo-passivo: mais comum em bancos, com alguns segundos de troca
```

No ativo-ativo, cuidado com a conta: se duas cópias trabalham a 80% cada e uma cai, a outra recebe 160%. A redundância só existe se **quem sobra aguenta tudo**.

## Caça ao ponto único

**Um exercício de meia hora**

```fluxo
Desenhe o caminho de um pedido, do clique ao banco
Aponte para cada caixa e pergunte: e se ela sumir agora?
Anote as que param tudo
Ordene por chance de cair e tamanho do estrago
Resolva a primeira da lista, e só ela
```

Inclua as caixas que não são computador: o DNS, a conta da nuvem, e a **pessoa** que é a única a saber fazer o deploy.

> [!sim] Teste a troca de propósito
>
> Desligue a cópia principal em um dia calmo, com todos olhando. A primeira vez sempre ensina alguma coisa.

> [!nao] Duplicar tudo
>
> Cada cópia custa dinheiro e traz problemas novos, como duas achando que são a principal. Leia sobre [quórum](/conceitos/quorum-e-split-brain) antes de duplicar um banco.

> [!atencao] Backup não é redundância
>
> A cópia ao lado repete **na hora** o apagão que alguém fez sem querer. Para voltar no tempo, só [backup](/conceitos/rpo-e-rto).
