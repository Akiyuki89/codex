> [!definicao]
>
> **Licença** é o texto que diz o que você pode fazer com um programa: usar, mudar, vender. O Redis mudou a dele duas vezes desde 2024. Para quem só **usa** o Redis em um site ou aplicativo, pouco muda. Para quem **vende Redis como serviço**, muda bastante.

> [!analogia] A receita da massa do Beto
>
> Durante anos, o Beto deixou a receita da massa na parede: **qualquer um copia**. Um dia, uma rede enorme passou a vender "a massa do Beto" sem ajudar em nada. Ele trocou o aviso: "**use à vontade na sua cozinha, mas não abra uma loja só para vender a minha massa**". Depois acrescentou outra opção: "pode até vender, desde que **mostre as suas mudanças** a quem come".

```animacao
receita-na-parede-redis
```

## As licenças por versão

| Versão | Licença | É código aberto pela OSI? |
| --- | --- | --- |
| Até 7.2 | BSD de 3 cláusulas | Sim |
| 7.4 | RSALv2 **ou** SSPLv1, à sua escolha | Não |
| 8 em diante | RSALv2, SSPLv1 **ou** AGPLv3, à sua escolha | Sim, pela AGPLv3 |

A **OSI** é a organização que mantém a lista de licenças reconhecidas como código aberto.

O que cada uma pede, em uma linha:

- **BSD:** faça o que quiser e mantenha o aviso de autoria.
- **RSALv2:** use, mude e distribua, mas não ofereça o Redis a terceiros como serviço gerenciado.
- **SSPLv1:** quem oferece como serviço precisa publicar também o código que usa para gerenciá-lo.
- **AGPLv3:** quem **modifica** o Redis e o deixa acessível pela rede precisa oferecer o código modificado a quem usa.

```ramos
O que você faz com o Redis?
Uso sem mudar, dentro do meu sistema -> Nada muda, e é gratuito
Mudei o código e deixo outros acessarem -> Leia a AGPLv3 com atenção
Quero vender Redis como serviço -> Fale com um advogado, ou veja o Valkey
```

Isto é um resumo, e não um conselho jurídico. Em uma empresa, quem decide é o setor jurídico.

## A separação de 2024

Quando a licença deixou de ser aberta, em março de 2024, empresas e mantenedores copiaram a versão 7.2 e continuaram de forma aberta, com o nome **Valkey**, na Linux Foundation. Ele mantém a BSD. Os dois são muito parecidos e vêm se afastando aos poucos. Há um artigo só para ele no fim da trilha.

## Ler o número da versão

```bash
redis-cli INFO server | grep redis_version
```

```text saída
redis_version:8.10.3
```

- **8**: a versão principal.
- **10**: a edição, com recursos novos.
- **3**: as correções. Suba esta sem medo; é aqui que saem as de segurança.

Em janeiro de 2027, a edição mais nova é a **8.12**. Os exemplos desta trilha foram rodados na **8.10**.

## O que entrou em cada edição

| Versão | Ano | Novidade que você vai ver por aqui |
| --- | --- | --- |
| 5 | 2018 | Streams |
| 6 | 2020 | ACL, TLS, RESP3 |
| 7.0 | 2022 | Functions, Pub/Sub dividido no cluster |
| 7.4 | 2024 | Prazo de validade por campo do hash |
| 8.0 | 2025 | JSON, busca, séries temporais e Bloom já incluídos; conjuntos de vetores |
| 8.4 | 2025 | `MSETEX`, `DELEX` e comparações no `SET` |
| 8.8 | 2026 | `INCREX` e o tipo array |
| 8.10 | 2026 | `BACKUP`, `LMOVEM`, hashes compactos |

## E o Redis Stack?

Era um pacote separado, com o Redis e os módulos de JSON, busca, séries temporais e Bloom. Desde o Redis 8, tudo isso **já vem junto**, com o nome *Redis Open Source*. Em tutorial antigo, troque "instale o Redis Stack" por "use o Redis 8".

> [!atencao] Confira a versão antes de copiar um comando
>
> Muito servidor ainda roda a 6 ou a 7. `INCREX`, por exemplo, responde *unknown command* ali. Este site diz a versão quando o comando é novo, e o `redis-cli` também: digite `help increx`.
