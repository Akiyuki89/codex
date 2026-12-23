## O que é

> [!definicao]
>
> **DDD** significa **Domain-Driven Design**, ou projeto guiado pelo domínio. É uma forma de construir software em que o código segue o negócio: usa as mesmas palavras, as mesmas regras e as mesmas divisões.

> [!analogia] A analogia do hospital
>
> Para a recepção, paciente é nome, documento e convênio. Para o médico, é histórico, exames e alergias. Para o financeiro, é quem paga a conta.
>
> A pessoa é a mesma, mas cada setor precisa de uma ficha diferente. Uma ficha única, com tudo para todos, não serviria bem a ninguém.

---

O nome vem do livro *Domain-Driven Design*, de Eric Evans, publicado em 2003. **Domínio** é o assunto que o sistema resolve: saúde, entregas, pagamentos.

## Qual problema ele resolve

> [!nao] O código fala outra língua
>
> O negócio diz "bloquear o usuário", e o código faz `user.status = 3`. A regra que encerra as sessões está em outro arquivo, e quem esquece dela cria um erro.

> [!sim] O código fala a língua do negócio
>
> O negócio diz "bloquear o usuário", e o código faz `user.block()`. O método muda o status e encerra as sessões, sempre.

## As duas partes do DDD

- **Estratégica:** entender o negócio e dividir o sistema. É a parte mais importante, e pode ser usada sozinha.
- **Tática:** escrever cada divisão em código, com peças como agregados e eventos.

### Ideias da parte estratégica

- **Linguagem ubíqua:** um vocabulário único, usado nas conversas e no código.
- **Bounded context:** o limite em que cada palavra tem um só sentido. No hospital, cada setor seria um.
- **Mapa de contextos:** o desenho de como esses limites conversam.

### Peças da parte tática

- **Entidade:** tem identidade e continua a mesma quando os dados mudam.
- **Value object:** vale pelo que contém, como um e-mail.
- **Agregado:** um grupo que precisa estar sempre correto em conjunto.
- **Evento de domínio:** um fato que já aconteceu.
- **Repositório:** guarda e recupera agregados.

## Como funciona

```animacao
ddd
```

## DDD não é uma estrutura de pastas

O DDD não exige pastas, framework nem banco específico. Ele costuma aparecer junto com a [arquitetura hexagonal](/conceitos/introducao-a-arquitetura-hexagonal), que protege o domínio da tecnologia, e com a separação entre comandos e consultas. São ideias que combinam, mas uma não depende da outra.

A [Estrutura base do DDD](/conceitos/estrutura-base-do-ddd) usa as três juntas.

## Quando usar

> [!sim] Faz sentido quando
>
> - as regras do negócio são complicadas e mudam com frequência;
> - há gente que entende do negócio disponível para conversar;
> - o sistema é grande, e a mesma palavra já significa coisas diferentes em cada área.

> [!nao] Pode não ser a melhor escolha quando
>
> - o sistema basicamente grava e lê cadastros;
> - a dificuldade é técnica, como desempenho, e não de regras;
> - ninguém do negócio participa, e as regras seriam adivinhadas.

Dá para usar DDD só na parte que mais importa para o negócio e deixar o resto simples.

---

> [!atencao] O erro mais comum: começar pelas pastas
>
> Criar `aggregates/` e `value-objects/` sem conversar com quem conhece o negócio só acrescenta arquivos. O DDD começa pela conversa, e o código vem depois.
