> [!definicao]
>
> Parte da lógica de um sistema pode ficar **no banco**, em regras, funções e gatilhos, ou **na aplicação**, no código. Não há resposta única: depende **do que a regra faz**.

> [!analogia] O porteiro e o gerente
>
> O **porteiro** cuida do que nunca muda: sem crachá não entra. O **gerente** decide o que muda toda semana: a promoção, o horário especial. Pedir ao porteiro que invente promoção dá confusão. Deixar o gerente cuidar da porta deixa a porta aberta.

```animacao
porteiro-e-gerente
```

## Uma divisão que funciona

| Regra | Onde | Por quê |
| --- | --- | --- |
| Preço não pode ser negativo | Banco, com `CHECK` | Vale para sempre e para todos |
| Pedido precisa de um cliente | Banco, com chave estrangeira | Protege a ligação |
| Somar vendas de 10 milhões de linhas | Banco, com `SUM` | Os dados já estão lá |
| Frete grátis acima de R$ 200 em dezembro | Aplicação | Muda toda hora |
| Enviar o e-mail de confirmação | Aplicação | É outro sistema |

## O que pesa a favor do código

- **Testes** — testar uma função em TypeScript é simples. Uma procedure exige um banco de pé.
- **Versões** — o código passa por revisão, e volta atrás com um clique.
- **Mão de obra** — mais gente sabe depurar o código do que PL/pgSQL.
- **Escala** — acrescentar servidores de aplicação é fácil. O banco é um só, e o processador dele é o mais disputado.

## O que pesa a favor do banco

- **Perto dos dados** — evita levar um milhão de linhas pela rede para devolver um número.
- **Vale para todos** — cinco programas gravam na mesma tabela, e a regra é uma só.
- **Sem brecha** — conferir e gravar no mesmo comando, sem outra pessoa no meio.

## Os dois extremos

> [!nao] Tudo no banco
>
> 400 procedures que chamam procedures. Ninguém mexe, porque ninguém sabe o que quebra.

> [!nao] Nada no banco
>
> Tabelas sem chave estrangeira, “porque o código cuida”. Um script de importação passa por fora do código, e nasce o pedido sem cliente.

> [!sim] O meio do caminho
>
> O banco **protege** o dado e faz as **contas grandes**. O código **decide** o que o negócio quer.

> [!atencao] Regra repetida
>
> “Desconto máximo de 30%” no `CHECK` e “máximo de 40%” no código: qual vale? Escolha **um dono** para cada regra e escreva qual é.
