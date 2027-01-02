> [!definicao]
>
> Uma **equipe de jogo** mistura gente que pensa em código, em imagem e em som. Para não virar confusão, o trabalho passa por **etapas**, e cada uma responde a uma pergunta antes de gastar mais.

> [!analogia] O primeiro boneco
>
> O seu Tião não corta mil bonecos no primeiro dia. Faz **um**, de papelão, e dá para o neto. O neto largou? Muda. O neto **não devolveu**? Aí sim se compra madeira para mil.

```animacao
boneco-de-papelao-cpp
```

## As etapas

| Etapa | Pergunta | Entrega |
| --- | --- | --- |
| **Ideia** | Vale tentar? | Uma página |
| **Protótipo** | É divertido, mesmo feio? | Quadrados que se movem |
| **Pré-produção** | Sabemos fazer, e quanto custa? | A **fatia pronta**, *vertical slice* |
| **Produção** | Fazer tudo | Fases, inimigos, sons |
| **Alfa** | Está tudo lá, mesmo com defeito? | O jogo do início ao fim |
| **Beta** | Está firme? | Só consertos, nada novo |
| **Lançamento** | | A versão enviada às lojas |
| **Depois** | O que quebrou? | Correções |

A **fatia pronta** é um pedaço pequeno com a qualidade do final: cinco minutos com arte, som e menus. Ela revela o custo real de cada minuto de jogo.

## O caminho de um inimigo

**Seis mãos no mesmo bicho**

```fluxo
Design: o que ele faz -> Arte: desenho e modelo -> Animação -> Programação -> Som -> Testes -> Design ajusta
```

Se o programador espera o modelo final para começar, a equipe para. Por isso se trabalha com **provisórios**: uma caixa vermelha já anda, ataca e morre.

## O que os outros esperam de você

- **Números fora do código.** Velocidade e vida em um arquivo que a designer muda sozinha.
- **Recarregar sem fechar o jogo.** Dez segundos a menos, cem vezes por dia.
- **Mensagens que ajudam.** "Falta a textura *braco.png* do robô", em vez de tela preta.
- **Prazo honesto.** "Três dias, e um de folga para o que eu não sei."

## Combinados que poupam semanas

| Assunto | Exemplo |
| --- | --- |
| Nomes | `inimigo_robo_andar_01` |
| Tamanho | 1 unidade é 1 metro |
| Para cima é | Y ou Z, decidido **uma vez** |
| Orçamento | 20 mil triângulos por personagem |
| Arquivos grandes | Git LFS ou Perforce, e quem pode editar agora |

Cada linha dessa tabela já custou um mês a alguém.

## Reuniões que valem

Uma rápida por dia, uma por semana **jogando juntos**. Jogar junto mostra o que nenhum relatório mostra: todos viram que a fase três está chata.

> [!nao] Equipe de uma pessoa
>
> As etapas continuam valendo, e a tentação de pular é maior. Sozinho, faça a fatia pronta do mesmo jeito. Ela vai dizer, em um mês, se o jogo dos sonhos leva um ano ou dez.

> [!atencao] "Já está quase pronto"
>
> Escreva o que é pronto: roda sem cair, tem som, a tela pausa, foi testado por outra pessoa. "Quase" sem lista costuma ser a metade.
