> [!definicao]
>
> Não existe a melhor arquitetura. Existe a que **combina** com o seu problema: quantas regras há, quantas pessoas mexem e por quantos anos vai durar. Este artigo dá as perguntas.

> [!analogia] A roupa da ocasião
>
> Terno é ótimo, e na praia é ridículo. Chinelo é ótimo, e na obra é perigoso. Ninguém pergunta "qual é a **melhor** roupa do mundo?". Pergunta-se: aonde vou, está frio, vou ficar quanto tempo? E quem vai crescer, como uma criança, compra com a **bainha por fazer**.

```animacao
roupa-da-ocasiao-cs
```

## Três perguntas

```ramos
Quantas regras de verdade existem?
Quase nenhuma: guarda, busca, lista -> Minimal API com DbContext direto
Algumas, e cada tela é um mundo -> Fatias verticais
Muitas, que se cruzam e mudam -> Domínio no centro, arquitetura limpa
```

```ramos
Quantas equipes mexem?
Uma -> Um projeto ou poucos
Duas a cinco -> Monólito modular
Muitas, que precisam publicar sozinhas -> Aí se fala em serviços
```

```ramos
Quanto tempo vai viver?
Um fim de semana, um teste de ideia -> O caminho mais curto
Anos, com gente entrando e saindo -> Invista em fronteiras e testes
```

## Três lavanderias

| | Rute sozinha | Rute com dez lojas | Rede nacional |
| --- | --- | --- | --- |
| Gente programando | 1 | 4 | 40 |
| Regras | Preço e prazo | Convênios, rotas, estoque | Tudo isso por estado |
| Desenho | Um projeto, pastas por funcionalidade | Monólito modular, com domínio em Pedidos | Alguns serviços, cada um modular |
| Testes | API com banco real | Mais os de unidade nas regras | Mais os de contrato |
| Erro típico | Quatro projetos no primeiro dia | Um `JOIN` entre módulos | Um serviço por tabela |

## Um sistema, vários desenhos

O módulo de Cobrança pode ter um domínio rico, e o de Cadastro ser três rotas com EF direto. **Não precisam ser iguais.** Exigir a mesma cerimônia em todos é o motivo mais comum de gente boa odiar arquitetura.

## Sinais de que passou do ponto

- Um campo novo na tela pede mudança em **oito** arquivos.
- Metade das classes só repassa a chamada.
- Há interface para tudo, e **uma** implementação de cada.
- Ninguém sabe dizer **que problema** aquela camada resolve.

## Sinais de que falta

- Ninguém quer mexer em um certo arquivo.
- A mesma regra aparece em três telas, com três resultados.
- Testar uma conta exige subir banco, fila e e-mail.
- Corrigir cancelamento quebrou o relatório.

## A bainha por fazer

Quatro hábitos deixam o caminho aberto e custam quase nada hoje:

1. Pastas por funcionalidade desde o primeiro dia.
2. Regras em classes que não conhecem HTTP nem banco.
3. Testes pela porta de fora, que sobrevivem à mudança de dentro.
4. Nenhum dado do banco devolvido cru no JSON.

Com eles, passar de um projeto para módulos é **mover arquivos**.

## Anote

```text docs/decisoes/0003-monolito-modular.md
# Monólito modular com três módulos

Situação: aceita, janeiro de 2027
Contexto: 4 pessoas, 3 assuntos, uma publicação por dia
Decisão: módulos Pedidos, Entregas e Cobrança, com schema próprio
Por que não serviços: ninguém aqui cuida de operação em tempo integral
Rever quando: dois times precisarem publicar em horários diferentes
```

Dez linhas. Daqui a dois anos, quem perguntar "por que fizeram assim?" terá resposta, e a **condição** para mudar.

> [!nao] O currículo não é requisito
>
> "Quero usar porque está em alta" é um motivo honesto para um projeto **de estudo**. No sistema dos outros, a conta fica com quem vai manter.

> [!atencao] Empresas famosas
>
> O desenho de quem tem mil engenheiros resolve problemas de quem tem mil engenheiros. Leia, aprenda, e volte às três perguntas.
