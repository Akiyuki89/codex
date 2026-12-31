> [!definicao]
>
> A Cloudflare tem quatro **planos por domínio**: **Free**, **Pro**, **Business** e **Enterprise**. O plano define quantas regras você pode criar, quais proteções entram e que tipo de ajuda recebe.

> [!analogia] A academia do bairro
>
> O plano básico libera a esteira e os pesos. O do meio inclui aula em grupo. O completo tem personal no horário marcado. O corpo de quem usa **só a esteira, todo dia**, melhora mais que o de quem paga o completo e não vai.

```animacao
planos-da-academia-cloudflare
```

## Preços em dezembro de 2026

| Plano | Pagando por ano | Pagando mês a mês |
| --- | --- | --- |
| **Free** | US$ 0 | US$ 0 |
| **Pro** | US$ 20 por mês | US$ 25 |
| **Business** | US$ 200 por mês | US$ 250 |
| **Enterprise** | Sob contrato | Não há |

O valor é **por domínio**. Dois sites no Pro são duas assinaturas. Você pode ter um domínio no Pro e nove no Free, na mesma conta.

## O que muda de verdade

| | Free | Pro | Business | Enterprise |
| --- | --- | --- | --- | --- |
| DNS, cadeado e cache | Sim | Sim | Sim | Sim |
| Proteção contra DDoS | Sim | Sim | Sim | Sim |
| Regras gerenciadas do WAF | Conjunto básico | Completas | Completas | Completas |
| Regras de firewall próprias | 5 | 20 | 100 | 1.000 |
| [Cache Rules](/conceitos/cache-rules) | 10 | 25 | 50 | 300 |
| Otimizar imagens (Polish) | Não | Sim | Sim | Sim |
| [Snippets](/conceitos/snippets-da-cloudflare) | Não | 25 | 50 | 300 |
| [Páginas de erro próprias](/conceitos/paginas-de-erro-proprias) | Não | Sim | Sim | Sim |
| Tamanho máximo de envio | 100 MB | 100 MB | 200 MB | Até 5 GB |
| Garantia de 100% no ar | Não | Não | Sim | Sim |

**DDoS** é um ataque que manda uma multidão falsa ao site. **WAF** é o filtro de pedidos perigosos. Os dois têm módulo próprio mais adiante.

## A ajuda também muda

- **Free:** comunidade, documentação e, para assuntos de conta e cobrança, o próprio painel.
- **Pro:** abre chamado por escrito.
- **Business:** chamado e conversa ao vivo.
- **Enterprise:** tudo isso e telefone para emergência.

Se o site fora do ar custa dinheiro por minuto, é esta tabela que decide, mais do que a quantidade de regras.

## Quando subir

```ramos
Free ou pago?
Blog, portfólio, site de bairro -> Free
Loja pequena em WordPress -> Pro, pelas regras gerenciadas
Loja que vive do site -> Business
Exigência de contrato, nota e auditoria -> Enterprise
```

> [!sim] Comece no Free e meça
>
> Subir de plano leva minutos. Fique um mês, veja o que faltou, e só então pague por aquilo.

> [!nao] Pagar o Pro esperando que o site fique rápido sozinho
>
> A rede e o cache são os mesmos nos três primeiros planos. O que o Pro traz são ferramentas, e alguém precisa ligá-las.

> [!atencao] Workers tem conta separada
>
> O plano do domínio não muda os limites do [Workers](/conceitos/limites-e-preco-dos-workers), que tem o próprio plano pago. É comum ter domínio no Free e Workers pago.
