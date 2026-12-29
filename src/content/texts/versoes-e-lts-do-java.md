> [!definicao]
>
> O Java lança uma versão nova **a cada seis meses**. Algumas são marcadas como **LTS**, de *Long-Term Support*: recebem correções de defeitos e de segurança por **vários anos**. As outras são cuidadas só até a versão seguinte.

> [!analogia] O livro didático da escola
>
> A editora lança uma edição nova **todo semestre**, com um exercício a mais aqui e ali. A escola não troca os livros de todo mundo a cada seis meses. Ela **adota** uma edição e fica com ela uns anos. Se aparece um erro de impressão, a editora manda a correção para as edições adotadas. As do meio, que ninguém adotou, ficam como estão.

```animacao
livro-didatico-java
```

## A linha do tempo

| Versão | Ano | LTS? | O que você vai notar |
| --- | --- | --- | --- |
| **8** | 2014 | Sim | Antiga, e ainda muito usada |
| **11** | 2018 | Sim | |
| **17** | 2021 | Sim | Fichas curtas, com `record` |
| **21** | 2023 | Sim | Threads virtuais |
| **25** | 2025 | **Sim** | O primeiro programa ficou bem menor |
| **26** | março de 2026 | Não | |
| **27** | setembro de 2026 | Não | A mais nova quando este texto foi escrito |

Hoje sai uma LTS a cada **dois anos**. Pela regra, a próxima é a 29, em setembro de 2027.

## Qual eu uso?

**Decida em três perguntas**

```fluxo
O projeto já existe? Use a versão dele
Está começando? Use a 25
Quer só espiar novidades? Use a mais nova
```

Esta trilha foi escrita e testada com a **25**. Se um exemplo não funcionar aí, confira a sua versão primeiro.

## Descobrir a sua

```bash
java --version
```

```text saída
openjdk 25.0.5.1 2026-11-17 LTS
OpenJDK Runtime Environment Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS)
OpenJDK 64-Bit Server VM Temurin-25.0.5.1+2 (build 25.0.5.1+2-LTS, mixed mode, sharing)
```

O que interessa é o primeiro número: **25**. Os outros são as correções. `2026-11-17` é a data desta edição, e `LTS` está escrito ali.

## Por que tanta gente ainda usa a 8?

Porque funciona, e trocar dá trabalho. Um sistema de banco com milhões de linhas precisa ser testado inteiro antes de mudar. É normal chegar a um emprego e achar Java 8, 11 ou 17.

A boa notícia: quase tudo que você aprende aqui vale para elas. O que é novo, o artigo avisa.

## Recursos em teste

Às vezes, uma novidade entra marcada como **preview**. Ela já existe, mas os criadores ainda podem mudar. O Java só aceita se você pedir com todas as letras, usando `--enable-preview`. Nesta trilha, preview aparece poucas vezes, e sempre com aviso.

- [ ] Sei o que quer dizer LTS
- [ ] Sei conferir a versão instalada
- [ ] Vou começar pela 25

> [!nao] Escolher sempre a mais nova para o trabalho
>
> A 26 parou de receber correções quando a 27 saiu. Um sistema de verdade precisa de anos de cuidado, e isso a LTS dá.

> [!atencao] Correção também se instala
>
> Usar a 25 não basta: ela ganha um pacote de correções a cada três meses. Uma 25 de um ano atrás tem falhas de segurança já conhecidas.
