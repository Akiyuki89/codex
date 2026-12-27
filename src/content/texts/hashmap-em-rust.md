> [!definicao]
>
> `HashMap<K, V>` guarda **pares**: uma chave, do tipo `K`, leva a um valor, do tipo `V`. Achar pela chave é rápido, com dez ou com um milhão de itens.

> [!analogia] A chapelaria do teatro
>
> Você entrega o casaco e recebe a ficha **27**. Na saída, mostra a 27, e o casaco vem direto. Ninguém revista casaco por casaco. A ficha é a chave, e o casaco é o valor.

```animacao
chapelaria-do-teatro-rust
```

## Guardar e buscar

```rust
use std::collections::HashMap;

let mut telefones = HashMap::new();
telefones.insert("Ana", "9999-1111");
telefones.insert("Bia", "9999-2222");

println!("{:?}", telefones.get("Ana"));
println!("{:?}", telefones.get("Caio"));
println!("{}", telefones.contains_key("Bia"));

telefones.insert("Ana", "9888-0000"); // troca o antigo
telefones.remove("Bia");
println!("{} contato: {}", telefones.len(), telefones["Ana"]);
```

```text
Some("9999-1111")
None
true
1 contato: 9888-0000
```

O `use` traz o nome para perto, porque o HashMap não vem à mão como o `Vec`. E `telefones["Caio"]`, com colchetes, **para o programa** se a chave não existir: prefira `get`.

## Contar palavras com entry

Esta é a receita mais usada. “Se não existe, comece do zero. Depois, some um”:

```rust
use std::collections::HashMap;

let texto = "o rato roeu a roupa do rei e o rato fugiu";
let mut contagem: HashMap<&str, u32> = HashMap::new();
for palavra in texto.split(' ') {
    *contagem.entry(palavra).or_insert(0) += 1;
}

let mut lista: Vec<_> = contagem.into_iter().collect();
lista.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
println!("{:?}", &lista[..3]);
```

```text
[("o", 2), ("rato", 2), ("a", 1)]
```

- **`entry(palavra)`** — vai até o lugar daquela chave, ocupado ou vago.
- **`or_insert(0)`** — se estiver vago, põe 0. Devolve um `&mut` para o valor.
- **`*… += 1`** — soma no valor.

Tudo com **uma** busca só. Fazer `contains_key`, depois `insert`, depois `get_mut` seriam três.

## Agrupar

```rust
use std::collections::HashMap;

let alunos = [("Ana", "Recife"), ("Bia", "Olinda"), ("Caio", "Recife")];
let mut por_cidade: HashMap<&str, Vec<&str>> = HashMap::new();
for (nome, cidade) in alunos {
    por_cidade.entry(cidade).or_default().push(nome);
}
println!("{:?}", por_cidade["Recife"]);
```

```text
["Ana", "Caio"]
```

`or_default` põe o valor inicial do tipo: aqui, uma lista vazia.

## Criar de uma vez

```rust
use std::collections::HashMap;

let precos = HashMap::from([("café", 18), ("pão", 1)]);
let total: i32 = precos.values().sum();
println!("{total}");
```

```text
19
```

## Usar o seu tipo como chave

A chave precisa ser comparável e “misturável”. Um [derive](/conceitos/derive-em-rust) resolve: `#[derive(PartialEq, Eq, Hash)]`. Números com vírgula não servem, porque não têm `Eq`.

> [!nao] Contar com a ordem
>
> O `for` sobre um HashMap sai em ordem **diferente a cada execução**, de propósito: isso protege contra ataques que forçam colisões. Precisa de ordem? Use [BTreeMap](/conceitos/outras-colecoes-em-rust) ou ordene uma lista, como acima.

> [!atencao] A chave vai junto
>
> `insert(nome, 1)` **move** a `String` para dentro do mapa. Para buscar, não precisa de outra `String`: num `HashMap<String, _>`, `mapa.get("Ana")` funciona com um `&str`.
