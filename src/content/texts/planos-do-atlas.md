> [!definicao]
>
> O Atlas tem três **tipos de cluster**: **Free**, que divide a máquina com outros; **Flex**, que divide e cresce um pouco; e **dedicado**, com máquinas só suas.

> [!analogia] Jeitos de morar
>
> O Free é o **sofá do amigo**: de graça, por uma mala. O Flex é o **quarto alugado**: seu, com cozinha dividida. O dedicado é a **casa**: cabe a família, e a conta de luz é sua.

```animacao
sofa-quarto-e-casa-mongodb
```

## Lado a lado

Valores da documentação em dezembro de 2026:

| | Free | Flex | Dedicado (M10 em diante) |
| --- | --- | --- | --- |
| Preço | Zero, sem prazo | US$ 8 a US$ 30 por mês | A partir de uns US$ 57 por mês |
| Espaço, contando índices | 0,5 GB | 5 GB | De 10 GB a terabytes |
| Operações por segundo | 100 | 500 | O que a máquina der |
| Conexões | 500 | 500 | Centenas a dezenas de milhares |
| Backup | Só em prévia | Diário | Completo, com volta ao minuto |
| Rede privada | Não | Não | Sim |
| Quantos por projeto | 1 | Vários | Vários (25 clusters por projeto) |

O espaço conta as fichas **abertas**, sem compressão. Meio giga acaba antes do que parece.

```ramos
Qual plano?
Estudando, ou um trabalho da faculdade -> Free
Primeiros clientes, pouco movimento -> Flex
Tem gente que perde dinheiro se cair -> Dedicado, M10 ou M30
Dados de saúde, contratos, rede privada -> Dedicado
Carga pesada o dia todo -> M30 ou mais
```

## M10 e M20 têm um porém

Eles usam processadores **por crédito**: aguentam picos curtos. Se a carga é alta o dia inteiro, o provedor freia, e o banco fica lento "sem motivo". Do **M30** em diante, isso não acontece.

## Atlas Core e Atlas Infinite

São nomes novos, de 2026. O **Core** é o Atlas de sempre, com disco e processador na mesma máquina. O **Infinite** separa os dois: o disco cresce sozinho, e mudar o tamanho da máquina não copia dados. Em dezembro de 2026, ele está em **prévia pública**, só na AWS e sem parte dos recursos. Para produção, use o Core.

> [!nao] O Free em produção
>
> Não há garantia de disponibilidade, nem rede privada, e o backup é só uma prévia. Ele também pode ser **pausado** se ficar muito tempo sem uso. É ótimo para aprender, e não para o sistema do cliente.

> [!atencao] Mudar é um clique, com um aviso
>
> Do Free ou Flex para o dedicado, o Atlas migra os dados, com alguns minutos fora do ar. Entre dedicados, troca uma máquina por vez, sem parar.
