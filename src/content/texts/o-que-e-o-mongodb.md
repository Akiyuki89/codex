> [!definicao]
>
> **MongoDB** é um banco de dados que guarda as informações em **documentos**: fichas com campos e valores, escritas em um formato parecido com o JSON.

> [!analogia] A pasta do paciente
>
> No consultório, a pasta da Ana tem tudo dela: nome, telefones, alergias e consultas. Você abre **uma pasta** e lê a história inteira. Ninguém precisa buscar os telefones em um armário e as alergias em outro. O MongoDB guarda pastas assim.

```animacao
pasta-do-paciente-mongodb
```

## Como é uma ficha

```js paciente
{
  nome: "Ana Lima",
  nascimento: new Date("1990-05-12"),
  telefones: ["11 99999-0000", "11 3333-0000"],
  alergias: ["dipirona"],
  convenio: { nome: "Vida", numero: "8812" }
}
```

Repare em três coisas:

- Cada **campo** tem um nome e um valor.
- `telefones` é uma lista. Cabem dois, dez ou nenhum.
- `convenio` é uma ficha dentro da ficha.

## Guardar e achar

Você conversa com o banco por comandos. Este guarda a ficha na coleção `pacientes`:

```js mongosh
db.pacientes.insertOne({
  nome: "Ana Lima",
  telefones: ["11 99999-0000", "11 3333-0000"],
  alergias: ["dipirona"],
  convenio: { nome: "Vida", numero: "8812" }
})
```

E este acha quem tem alergia a dipirona:

```js mongosh
db.pacientes.find({ alergias: "dipirona" }, { _id: 0, nome: 1, alergias: 1 })
```

O resultado:

```text resposta
[ { nome: 'Ana Lima', alergias: [ 'dipirona' ] } ]
```

Você perguntou "quem tem dipirona na lista?" e ele olhou **dentro** da lista. Não foi preciso cruzar tabelas.

## As palavras que você vai ouvir

| Palavra | O que é | Na analogia |
| --- | --- | --- |
| Documento | Uma ficha | A pasta da Ana |
| Coleção | Um conjunto de fichas do mesmo assunto | A gaveta de pacientes |
| Banco | Um conjunto de coleções | O arquivo do consultório |
| Servidor | O programa que guarda e entrega tudo | Quem cuida do arquivo |

## Onde ele aparece

- Catálogo de loja, em que cada produto tem detalhes diferentes.
- Aplicativo de celular, com perfil e preferências de cada pessoa.
- Conteúdo de site, como artigos e comentários.
- Leituras de sensores ao longo do tempo.
- Busca por texto e por semelhança, usada em sistemas com IA.

> [!nao] Achar que ele não tem regra nenhuma
>
> O MongoDB **aceita** fichas de formatos diferentes na mesma coleção, mas isso não obriga você a bagunçar. O formato existe, só que quem cuida dele é o seu código. Dá também para pedir ao banco que [confira o formato](/conceitos/validacao-com-json-schema-no-mongodb).

> [!atencao] De onde vem o nome
>
> Mongo vem de *humongous*, uma palavra informal em inglês para "enorme". A ideia desde o início era guardar muito dado e poder [dividi-lo entre várias máquinas](/conceitos/sharding-no-mongodb).
