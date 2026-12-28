> [!definicao]
>
> Um **banco chave-valor** é o banco de dados mais direto que existe. Você guarda um valor com um nome, `cor = azul`, e depois pede pelo nome. O nosso guarda no disco e se chama **gaveteiro**.

> [!analogia] A discoteca da rádio
>
> A rádio tem dez mil discos. Cada disco novo vai para **o fim da estante**, sem arrumar nada. Na mesa do arquivista há um fichário: “Sabiá, estante 3, posição 120”. O locutor pede, o arquivista olha **a ficha** e vai direto ao lugar. Ninguém percorre a estante.

```animacao
discoteca-da-radio-rust
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Queda no meio da gravação | Meio valor no arquivo, e ninguém percebe | Uma conferência em cada registro |
| Disco lento | Cada cliente espera o disco sozinho | Uma thread grava por todos os que esperam |
| Trava única | Quem lê espera quem grava | A leitura vai ao disco sem trava nenhuma |
| Lixo | Mil gravações na mesma chave ocupam mil lugares | Limpeza em segundo plano, com o banco aberto |
| Cliente estranho | Um pedido torto reserva 90 GB de memória | Limite conferido antes de reservar |

O desenho tem nome: chama-se **Bitcask**, e nasceu dentro do banco Riak. A mesma família de ideias aparece em muitos bancos: escrever em sequência, conferir, resumir depois.

## O caminho de um valor

**SET cor azul**

```fluxo
O servidor lê o pedido e confere os tamanhos
O pedido entra na fila do escrivão
O escrivão junta todos os que esperam e grava no fim do arquivo
O disco confirma
O índice aponta cor para o novo lugar
O cliente recebe OK
```

## As pastas

```arvore
gaveteiro/
├── Cargo.toml
├── rustfmt.toml
├── src/
│   ├── lib.rs
│   ├── motor.rs  # a porta: obter, gravar, apagar
│   ├── registro.rs  # o formato, só bytes
│   ├── segmento.rs  # os arquivos
│   ├── banco.rs  # o índice e o escrivão
│   ├── compactar.rs  # a limpeza
│   ├── resp.rs  # a língua do Redis
│   ├── servidor.rs
│   ├── main.rs
│   └── bin/
│       └── medir.rs  # compara com a versão ingênua
└── tests/
    ├── queda.rs
    └── rede.rs
```

```toml Cargo.toml
[package]
name = "gaveteiro"
version = "1.0.0"
edition = "2024"
default-run = "gaveteiro"

[dependencies]
crc32fast = "1.5"

[dev-dependencies]
proptest = "1.12"
tempfile = "3"

[profile.release]
lto = "thin"
```

Só há uma dependência no programa final, a `crc32fast`, que faz a conta de conferência usando instruções do processador. As outras duas servem aos testes.

```rust src/lib.rs
pub mod banco;
mod compactar;
pub mod motor;
pub mod registro;
pub mod resp;
mod segmento;
pub mod servidor;
```

```toml rustfmt.toml
max_width = 100
use_small_heuristics = "Max"
```

## Experimente

```bash
cargo run --release -- dados 127.0.0.1:6380
```

Em outro terminal, com o cliente do Redis:

```text
$ redis-cli -p 6380 SET cor azul
OK
$ redis-cli -p 6380 GET cor
azul
$ redis-cli -p 6380 DEL cor
1
```

## Aonde queremos chegar

Contra uma versão ingênua com o **mesmo formato** e a mesma promessa de só confirmar depois do disco, em duas rodadas:

| Situação | Ingênua | Gaveteiro |
| --- | --- | --- |
| 64 threads gravando | 1.600 e 1.900 por segundo | 52 mil e 45 mil |
| 8 threads lendo | 650 e 610 mil por segundo | 9,8 e 11 milhões |
| Pior leitura com gente gravando | 2,3 e 4 segundos | 6 e 22 milésimos |

> [!atencao] É para aprender
>
> Para um programa de verdade, use SQLite, RocksDB ou o próprio Redis. Eles têm transação, busca por faixa e muitos anos de defeitos encontrados. Aqui o ganho é outro: depois de escrever um, você lê a documentação dos grandes sabendo **o que cada opção liga**.
