> [!definicao]
>
> Cada **versão** do PHP tem um número, como 8.6. Ela recebe consertos por um tempo, o **suporte**. Depois, os defeitos encontrados não são mais corrigidos.

> [!analogia] A validade da semente
>
> O Seu Nino compra sementes com data no pacote. No primeiro ano, tudo brota. No segundo, brota quase tudo. **Depois da data**, ele até pode plantar, e talvez nasça. Só não reclame com o vendedor. Usar um PHP vencido é assim: funciona hoje, e ninguém responde por ele amanhã.

```animacao
validade-da-semente-php
```

## Qual é a sua

```bash
php -v
```

```text saída
PHP 8.6.1 (cli) (built: Dec 19 2026 02:20:30) (ZTS)
```

Os três números têm sentidos diferentes:

| Parte | Exemplo | Quando muda |
| --- | --- | --- |
| A primeira | **8**.6.1 | Raramente. Coisas antigas param de funcionar |
| A do meio | 8.**6**.1 | Todo ano. Novidades e avisos |
| A última | 8.6.**1** | Quase todo mês. **Só consertos**: atualize sem medo |

## O calendário

| Versão | Saiu em | Correções até | Segurança até |
| --- | --- | --- | --- |
| 8.2 | dez. 2022 | dez. 2024 | **31 dez. 2026** |
| 8.3 | nov. 2023 | dez. 2025 | 31 dez. 2027 |
| 8.4 | nov. 2024 | dez. 2026 | 31 dez. 2028 |
| 8.5 | nov. 2025 | dez. 2027 | 31 dez. 2029 |
| **8.6** | 19 nov. 2026 | dez. 2028 | 31 dez. 2030 |

A regra é fácil de guardar: **dois anos** de cuidado completo e **mais dois** só com falhas de segurança. O quadro oficial fica em [php.net](https://www.php.net/supported-versions.php).

## Qual usar

- **Vai aprender ou começar um projeto:** 8.6, a deste curso
- **Vai entrar em um projeto que já existe:** a versão dele
- **A hospedagem só tem a 8.3:** serve, até o fim de 2027. Quase tudo daqui funciona, e avisamos quando algo é mais novo

## Novidades recentes que você vai ver aqui

| Versão | O que trouxe |
| --- | --- |
| 8.4 | Propriedades que calculam e conferem o próprio valor |
| 8.5 | O operador pipe, que encadeia passos |
| 8.6 | Preencher só parte de uma função, `clamp()` e `Duration` |

```php novidades.php
<?php
echo clamp(130, 0, 100), "\n";                             // 8.6: prende o número entre 0 e 100

$gritar = str_replace('.', '!', ?);                        // 8.6: guarda a função com uma parte por preencher
echo 'chegaram as rosas.' |> ucfirst(...) |> $gritar, "\n";   // 8.5: passa o texto de uma para a outra
```

Rodando com `php novidades.php`:

```text saída
100
Chegaram as rosas!
```

Não tente decorar isso. É só para reconhecer quando aparecer.

## O que acontece quando vence

O programa continua rodando. O perigo é outro: alguém descobre uma falha, ela é consertada nas versões novas e **anunciada**. A partir daí, quem procura sites para invadir sabe exatamente o que tentar nos antigos.

- [ ] Sei a minha versão, e até quando ela vale
- [ ] Anotei a data no calendário

> [!nao] Vários PHPs na mesma máquina
>
> Dá para ter mais de um, e é comum quando se cuida de projetos antigos e novos. O jeito mais simples é o [Docker](/conceitos/php-com-docker), um para cada projeto.

> [!atencao] Esperar a versão “amadurecer”
>
> Para o **primeiro mês**, faz sentido em sistemas importantes. Depois disso, quem espera demais troca duas versões de uma vez, e o trabalho dobra.
