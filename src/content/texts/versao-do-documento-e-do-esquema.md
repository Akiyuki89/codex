> [!definicao]
>
> **Versão do esquema**: um número que diz **em que formato** a ficha foi escrita. **Versão do documento**: cópias de **como ela era** antes de cada mudança.

> [!analogia] Formulário e rascunhos
>
> No rodapé do formulário há "modelo 3": é a versão do **esquema**. Na gaveta, os rascunhos do seu contrato, do primeiro ao último: são as versões do **documento**.

```animacao
formulario-e-rascunhos-mongodb
```

## Versão do esquema

Antes, o telefone era um texto. Agora é uma lista de contatos:

```js le.mjs
const paraVersao2 = (p) => ({
  _id: p._id,
  nome: p.nome,
  contatos: p.telefone ? [{ tipo: "telefone", valor: p.telefone }] : [],
  versao: 2,
});

const ler = (p) => ((p.versao ?? 1) === 1 ? paraVersao2(p) : p);

console.log(ler({ _id: 1, nome: "Ana", telefone: "1111" }));
console.log(ler({ _id: 2, nome: "Beto", contatos: [], versao: 2 }));
```

```bash
node le.mjs
```

```text saída
{
  _id: 1,
  nome: 'Ana',
  contatos: [ { tipo: 'telefone', valor: '1111' } ],
  versao: 2
}
{ _id: 2, nome: 'Beto', contatos: [], versao: 2 }
```

Ficha sem número é a versão 1. O resto do sistema só conhece a versão 2. As fichas antigas são convertidas quando alguém as abre, ou por uma [rotina](/conceitos/migrar-formato-sem-parar).

## Versão do documento

```js mongosh
db.contratos.insertOne({ _id: 1, rev: 1, valor: 100 }).acknowledged
const alterar = (id, mudanca) => {
  const atual = db.contratos.findOne({ _id: id })
  const { _id, ...resto } = atual
  db.contratosHistorico.insertOne({ _id: { contrato: id, rev: atual.rev }, ...resto, ate: new Date() })
  return db.contratos.updateOne({ _id: id, rev: atual.rev }, { $set: mudanca, $inc: { rev: 1 } }).modifiedCount
}
alterar(1, { valor: 120 })
alterar(1, { valor: 150 })
db.contratos.findOne()
db.contratosHistorico.find({ "_id.contrato": 1 }, { valor: 1 })
```

O resultado:

```text resposta
{ _id: 1, rev: 3, valor: 150 }
[
  { _id: { contrato: 1, rev: 1 }, valor: 100 },
  { _id: { contrato: 1, rev: 2 }, valor: 120 }
]
```

A coleção principal tem só a **atual**, leve e rápida. O histórico responde "como era em março?".

O `rev` no filtro também impede que duas pessoas alterem ao mesmo tempo: é o [controle otimista](/conceitos/controle-otimista-no-mongodb).

## Qual você precisa?

```ramos
Qual é a pergunta?
Como leio fichas gravadas há dois anos? -> Versão do esquema
Como era este contrato em março? -> Versão do documento
Quem mudou o preço, e quando? -> Versão do documento, com o autor
```

> [!nao] Histórico dentro da própria ficha
>
> Uma lista `historico` que ganha uma cópia da ficha a cada mudança engorda rápido e passa a ser lida em toda busca. Separe.

> [!atencao] Dado pessoal no histórico
>
> Quando alguém pede a exclusão dos dados, o histórico conta. Planeje como apagar ou esconder também lá. Veja [LGPD no MongoDB](/conceitos/lgpd-no-mongodb).
