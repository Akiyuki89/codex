> [!definicao]
>
> O Angular ganha uma versão **principal** por ano, como a 22, e várias menores no meio. O comando **`ng update`** troca os pacotes e ainda roda **migrações**: programas que reescrevem o seu código para o jeito novo.

> [!analogia] A revisão do carro
>
> Quem faz a revisão na data troca óleo e filtro, e volta no mesmo dia. Quem pula **cinco anos** descobre que a peça saiu de linha, o mecânico precisa de uma semana e a conta assusta. O carro é o mesmo.

```animacao
revisao-do-carro-angular
```

## O calendário

| Fase | Dura | Recebe |
| --- | --- | --- |
| Ativa | 12 meses | Novidades e consertos |
| Suporte longo (LTS) | Mais 12 meses | Só falhas graves e de segurança |

No fim de 2026, a **22** está ativa, e a **21** está em suporte longo. Da 20 para trás, **acabou**: nem falha de segurança é consertada.

## Passo a passo

**Uma versão por vez**

```fluxo
Commit de tudo, testes verdes
Ler o guia de atualização da sua versão
Rodar o ng update
Rodar testes e build
Abrir o site e olhar
Commit, e só então a próxima
```

```bash
ng update
ng update @angular/core@22 @angular/cli@22
```

O primeiro só **mostra** o que há para atualizar. Em dia, ele responde:

```text Saída
We analyzed your package.json and everything seems to be in order. Good work!
```

O segundo faz o trabalho. Se usa o Material, inclua `@angular/material@22` na mesma linha. Ele se recusa a rodar com mudanças sem commit, e isso é bom: `git diff` mostra **exatamente** o que a migração mexeu.

O guia em `angular.dev/update-guide` pergunta de onde e para onde você vai, e lista o que conferir à mão.

> [!nao] Pular da 18 para a 22 de uma vez
>
> As migrações de cada versão contam com a anterior. Suba 19, 20, 21, 22, com um commit em cada.

## O que a 22 mudou sozinha

Algumas migrações que rodam na ida para a 22:

| Mudou no Angular | O que a migração faz |
| --- | --- |
| `OnPush` virou o padrão | Escreve o modo antigo nos componentes que dependiam dele |
| Templates estritos viraram o padrão | Mantém desligado em quem não usava |
| O `HttpClient` passou a usar `fetch` | Mantém o modo antigo em quem precisa |

O padrão é este: o projeto **continua igual**, e você adota a novidade quando quiser.

## Os pacotes de fora

```text Um aviso comum
npm error ERESOLVE could not resolve
```

Uma biblioteca ainda não aceita a versão nova. Antes de forçar com `--force`, veja se ela tem versão compatível. Se parou no tempo, é a hora de procurar outra.

> [!nao] Atualizar Angular e trocar a biblioteca de tabelas no mesmo dia
>
> Quando algo quebrar, você não saberá qual das duas foi.

## Experimental, prévia, estável

A documentação marca cada peça:

| Selo | Quer dizer |
| --- | --- |
| *Experimental* | Pode mudar ou sumir a qualquer momento |
| *Developer preview* | Quase pronta, e ainda pode mudar numa versão menor |
| Sem selo | Estável: só muda com aviso, e fica **pelo menos** uma versão principal como obsoleta |

> [!sim] Em produção, prefira o estável
>
> Se usar uma prévia, isole-a num arquivo só, para a troca doer num lugar.

> [!atencao] Marque na agenda
>
> Uma tarde por ano mantém o projeto vivo. O atraso de três anos vira um projeto à parte, que ninguém quer pagar.
