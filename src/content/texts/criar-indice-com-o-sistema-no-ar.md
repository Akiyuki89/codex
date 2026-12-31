> [!definicao]
>
> Criar um índice em uma coleção cheia exige **ler todas as fichas**. O banco faz isso com o sistema funcionando, e só segura a coleção por instantes, no início e no fim.

> [!analogia] Reforma com a loja aberta
>
> O pedreiro trabalha num canto, e as vendas seguem. A loja fecha **cinco minutos** para trazer o material e cinco para tirar o tapume. Mas há poeira e barulho: ninguém escolhe a véspera de Natal.

```animacao
loja-em-reforma-mongodb
```

## Criar

```js mongosh
db.eventos.insertMany(Array.from({ length: 60000 }, (_, i) => ({ tipo: i % 20, em: new Date(2026, 0, 1, 0, i) }))).acknowledged
db.eventos.createIndex({ tipo: 1, em: -1 })
```

O resultado:

```text resposta
tipo_1_em_-1
```

A opção `background: true`, que aparece em textos antigos, **não faz mais nada** desde a versão 4.2. Todas as criações já são assim.

## Vários de uma vez

```js mongosh
db.eventos.createIndexes([{ em: 1 }, { tipo: 1 }])
```

O resultado:

```text resposta
[ 'em_1', 'tipo_1' ]
```

A coleção é lida **uma vez só** para os dois. Bem melhor que criar um por um.

## Acompanhar

Em outra janela, enquanto roda:

```js exemplo
const criando = db.currentOp({ "command.createIndexes": { $exists: true } }).inprog
criando.map(o => `${o.msg} ${o.progress?.done}/${o.progress?.total}`)
```

O registro do servidor também mostra a porcentagem.

## Antes de começar

**A lista do dia**

```fluxo
Teste o índice em uma cópia, com explain
Confira o espaço em disco: folga de pelo menos uma vez e meia o tamanho do índice
Escolha o horário mais calmo
Confirme que não há consulta de horas rodando na coleção
Crie e acompanhe
Confira se a tela ficou mais rápida
```

A consulta de horas merece atenção: a trava do começo **espera** por ela, e todo mundo que chega depois espera pela trava.

## Em um grupo de servidores

Com um [replica set](/conceitos/replica-set), todos os membros constroem ao mesmo tempo e confirmam juntos. Para coleções enormes, há a criação **um servidor por vez** (*rolling*): cada um sai do grupo, cria e volta. O Atlas oferece isso em uma caixa de seleção.

## Cancelar

`Ctrl+C` no terminal **não** interrompe. Use `db.eventos.dropIndex("tipo_1_em_-1")`, que cancela a construção em andamento.

> [!nao] Criar índices quando a aplicação liga
>
> Muitas bibliotecas fazem isso, como o [Mongoose](/conceitos/mongoose-esquema-e-modelo) com `autoIndex`. Numa coleção de 200 milhões, publicar uma versão vira uma construção de duas horas na segunda de manhã. Desligue em produção.

> [!atencao] O índice único pode falhar no fim
>
> Se aparecer um valor repetido, a criação inteira é desfeita. Procure os repetidos **antes**, como em [índice único](/conceitos/indice-unico-no-mongodb).
