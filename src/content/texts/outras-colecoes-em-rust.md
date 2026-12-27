> [!definicao]
>
> Além de [Vec](/conceitos/vec-em-rust) e [HashMap](/conceitos/hashmap-em-rust), a biblioteca padrão traz coleções para necessidades específicas: **sem repetição**, **em ordem**, **pelas duas pontas** e **por prioridade**.

> [!analogia] Os móveis da casa
>
> Roupa vai no armário, talher na gaveta com divisórias, guarda-chuva no porta-guarda-chuva. Tudo caberia num baú só. O móvel certo faz você achar o que procura sem revirar nada.

```animacao
moveis-da-casa-rust
```

## HashSet: sem repetição

```rust
use std::collections::HashSet;

let mut vistos = HashSet::new();
for codigo in [7, 3, 7, 9, 3] {
    if !vistos.insert(codigo) {
        println!("{codigo} repetido");
    }
}

let ana = HashSet::from(["ação", "drama"]);
let bia = HashSet::from(["drama", "poesia"]);
println!("em comum: {:?}", ana.intersection(&bia).collect::<Vec<_>>());
```

```text
7 repetido
3 repetido
em comum: ["drama"]
```

`insert` devolve `false` quando o item já estava lá. Há também `union` (todos) e `difference` (só de um lado).

## BTreeMap: sempre em ordem

```rust
use std::collections::BTreeMap;

let mut agenda = BTreeMap::new();
agenda.insert(14, "dentista");
agenda.insert(9, "reunião");
agenda.insert(18, "aula");

for (hora, compromisso) in &agenda {
    println!("{hora}h {compromisso}");
}
println!("depois das 10h: {:?}", agenda.range(10..).next());
```

```text
9h reunião
14h dentista
18h aula
depois das 10h: Some((14, "dentista"))
```

Os métodos são quase os mesmos do HashMap, e a chave precisa de `Ord` em vez de `Hash`. O `range` é o superpoder: “tudo entre estas duas chaves”. Existe o `BTreeSet` também.

## VecDeque: fila de verdade

```rust
use std::collections::VecDeque;

let mut fila = VecDeque::from(["Ana", "Bia"]);
fila.push_back("Caio"); // entra no fim
fila.push_front("Dona Rita"); // prioridade
println!("atende {:?}", fila.pop_front());
println!("{fila:?}");
```

```text
atende Some("Dona Rita")
["Ana", "Bia", "Caio"]
```

Num `Vec`, tirar do começo empurra todos. Aqui, não. Lê-se “véc-déck”.

## BinaryHeap: o mais importante primeiro

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

let mut espera = BinaryHeap::from([(2, "torção"), (5, "infarto"), (1, "resfriado")]);
espera.push((4, "fratura"));
while let Some((gravidade, caso)) = espera.pop() {
    print!("{gravidade}:{caso} ");
}
println!();

let mut menores = BinaryHeap::from([Reverse(30), Reverse(5), Reverse(12)]);
println!("{:?}", menores.pop());
```

```text
5:infarto 4:fratura 2:torção 1:resfriado 
Some(Reverse(5))
```

É a triagem do hospital. Ela entrega o **maior** primeiro; envolva em `Reverse` para sair o menor.

## Qual móvel usar

| Preciso de… | Use |
| --- | --- |
| Uma lista | `Vec` |
| Achar pela chave | `HashMap` |
| Achar pela chave, em ordem ou por faixa | `BTreeMap` |
| Saber se já vi | `HashSet` |
| Entrar por um lado e sair pelo outro | `VecDeque` |
| Pegar sempre o maior | `BinaryHeap` |

Todas nascem de um iterador, com `collect()`: basta dizer o tipo desejado.

> [!atencao] Lista pequena ganha de conjunto
>
> Com dez ou vinte itens, `vec.contains(&x)` costuma ser tão rápido quanto um `HashSet`, ou mais. Troque de coleção quando a lista crescer, ou quando o nome do tipo deixar a intenção mais clara.
