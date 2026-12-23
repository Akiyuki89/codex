## Definição

> [!definicao]
>
> A **Lei de Conway** diz que toda organização que projeta um sistema acaba produzindo um desenho que **copia a sua própria estrutura de comunicação**.

Em outras palavras: o jeito como os times conversam aparece no jeito como as partes do software conversam.

A ideia é de Melvin Conway, no artigo *How Do Committees Invent?*, publicado em 1968. O nome “Lei de Conway” foi dado depois por Fred Brooks, no livro *The Mythical Man-Month*.

```diagrama
lei-de-conway
```

## Por que acontece

Para duas partes de um sistema funcionarem juntas, quem as constrói precisa combinar como elas se encaixam. Dentro de um time, essa conversa é fácil, e o código fica mais ligado. Entre times distantes, a conversa é rara, e surge ali uma fronteira: uma API, um arquivo trocado ou uma etapa manual.

## Exemplo

Uma empresa separa as pessoas em time de interface, time de servidor e time de banco de dados. O sistema nasce com três camadas, e uma mudança pequena, como incluir um campo no cadastro, passa pelas filas dos três times.

Outra empresa organiza os times por assunto: catálogo, pedidos e pagamentos. Cada um cuida da interface, do servidor e dos dados da sua parte. O mesmo campo novo é resolvido dentro de um time só.

## Como usar a favor

Se a organização molda o sistema, dá para começar pela organização. Essa estratégia é conhecida como [manobra inversa de Conway](/conceitos/inverse-conway-maneuver):

```fluxo
Definir a arquitetura desejada
Organizar os times de acordo com ela
Deixar cada time cuidar da sua parte
Rever quando o sistema mudar
```

> [!sim] Perguntas para o líder
>
> - Quais times precisam conversar para entregar uma mudança comum?
> - As fronteiras do sistema combinam com as dos times?
> - Há uma parte do sistema sem um time responsável?

> [!nao] Erro comum
>
> Adotar [microsserviços](/conceitos/monolito-e-microsservicos) mantendo os times divididos por camada. Cada mudança continua dependendo de todos, agora com a rede no meio.

---

> [!atencao] Até onde ela vai
>
> É uma tendência observada, e não uma lei da física. Mudar os times também não conserta sozinho o código que já existe: ele ainda precisa ser reorganizado.
