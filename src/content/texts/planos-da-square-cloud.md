> [!definicao]
>
> Você compra um **total de memória** e reparte. Cada aplicação reserva a parte dela no arquivo de configuração.

> [!analogia] A vaga de garagem
>
> Você comprou quatro vagas. Carro **parado** também ocupa vaga. Para estacionar outro, tire um ou compre mais vagas.

```animacao
quatro-vagas-square
```

## Os planos

Preços por mês, conferidos em dezembro de 2026.

| Plano | Memória | Preço | Muda o quê |
| --- | --- | --- | --- |
| **Hobby** | 1 GB | R$ 12,49 | Para começar |
| **Hobby** | 2 GB | R$ 24,99 | |
| **Standard** | 4 GB | R$ 44,99 | Domínio próprio e banco gerenciado |
| **Standard** | 6 GB | R$ 64,99 | |
| **Standard** | 8 GB | R$ 84,99 | |
| **Pro** | 12 GB | R$ 124,99 | Mais registros e medidas |
| **Pro** | 16 GB | R$ 179,99 | |
| **Enterprise** | Sob medida | A partir de R$ 299,90 | |

Não há plano grátis. Na primeira compra, dá para pedir o dinheiro de volta em até 7 dias.

## Quanto eu preciso?

| Tipo | Mínimo |
| --- | --- |
| Bot | 256 MB |
| Site ou API | 512 MB |
| Next.js | 1 GB é o recomendado |
| Redis | 512 MB |
| PostgreSQL, MySQL, MongoDB | 1 GB |

O projeto Recados completo:

| Parte | Memória |
| --- | --- |
| API | 512 MB |
| Front | 512 MB |
| PostgreSQL | 1 GB |
| **Total** | **2 GB, mas o banco pede o Standard de 4 GB** |

Com o front na Netlify e o banco no Neon, os dois grátis, sobra só a API: cabe no Hobby de 1 GB.

## Pagamento

- **Pix** não renova sozinho. Marque no calendário.
- **Cartão** renova.
- Com o plano vencido, os backups ficam guardados por 30 dias.

> [!sim] Comece com 512 MB e olhe o gráfico
>
> O painel mostra a memória usada. Aumente quando passar de 80% com frequência.

> [!nao] Reservar 4 GB para uma API que usa 90 MB
>
> A reserva sai do seu total, usando ou não.

> [!atencao] Trocar de plano é seguro
>
> Subir de plano mantém as aplicações. Para descer, a soma das reservas precisa caber no novo total.
