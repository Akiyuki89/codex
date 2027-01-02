> [!definicao]
>
> **Assistentes de código** são programas com IA que leem o seu projeto, explicam, escrevem e alteram arquivos a seu pedido. Os da AWS passam por uma troca: o **Amazon Q Developer** nos editores está saindo, e o **Kiro** é o sucessor indicado.

> [!analogia] O pedreiro rápido e a planta
>
> Chegou um pedreiro que levanta parede em uma hora. Diga "faz um quarto ali" e ele faz, **rápido e no lugar errado**. Com a **planta na mão**, medidas e porta marcada, ele faz certo de primeira. Você continua passando o nível na parede antes de pintar. E não entrega a ele a chave do cofre.

```animacao
pedreiro-rapido-e-a-planta-aws
```

## Quem é quem, em janeiro de 2027

| Nome | Situação |
|---|---|
| Amazon Q Developer, plugins de editor | funciona até **30 de abril de 2027** |
| Conversa dentro do console da AWS | continua, com o nome *AWS assistant* |
| Amazon Q Business | fechado a clientes novos desde 2026 |
| Amazon CodeWhisperer | nome antigo do Q Developer |
| **Kiro** | o caminho recomendado para escrever código |

Se o seu tutorial manda instalar o plugin do Q, confira a data dele. A AWS publica um roteiro de migração para o Kiro.

## O Kiro

É o mesmo agente em vários lugares: um editor próprio, a linha de comando, o site e o celular. Ele abre arquivos, roda comandos, usa ferramentas por [MCP](/conceitos/chamada-de-ferramentas-e-mcp) e escolhe entre vários modelos. Três ideias o diferenciam de um chat ao lado do código:

- **Specs**: antes de programar, ele escreve o que vai fazer, e você aprova.
- **Steering**: arquivos com as regras do projeto, lidos em toda conversa.
- **Hooks**: uma ação automática quando algo acontece, como rodar os testes ao salvar.

```arvore
.kiro
  steering
    product.md # o que é o produto e para quem
    tech.md # linguagens e bibliotecas permitidas
    structure.md # onde fica cada coisa
  specs
    frete-gratis
      requirements.md # o que precisa acontecer
      design.md # como vai ser feito
      tasks.md # passos, um por um
```

Esses arquivos vão para o Git. A equipe inteira, e qualquer assistente, passam a ler as mesmas regras.

## Por que escrever antes

O pedido foi "frete grátis acima de 80 reais". Este é um código plausível, do tipo que qualquer assistente (ou pessoa) entrega:

```py frete.py
def frete(itens, cupom=0):
    total = sum(preco * quantidade for preco, quantidade in itens)
    return 0 if total > 80 else 12
```

Parece certo. Agora, com os requisitos escritos como exemplos:

```py teste_frete.py
from frete import frete
casos = [
    ("80 reais exatos já ganham",         ([(40, 2)], 0),  0),
    ("79,90 paga",                        ([(79.90, 1)], 0), 12),
    ("o cupom entra antes da conta",      ([(90, 1)], 20), 12),
    ("sacola vazia não tem frete",        ([], 0), 0),
]
for nome, (itens, cupom), esperado in casos:
    obtido = frete(itens, cupom)
    print("ok  " if obtido == esperado else "ERRO", nome, "" if obtido == esperado else f"(deu {obtido}, era {esperado})")
```

O resultado:

```text saída
ERRO 80 reais exatos já ganham (deu 12, era 0)
ok   79,90 paga 
ERRO o cupom entra antes da conta (deu 0, era 12)
ERRO sacola vazia não tem frete (deu 12, era 0)
```

Três erros, e nenhum é de programação: **ninguém tinha dito** se 80 conta, se o cupom vem antes, o que fazer com a sacola vazia. A spec obriga a responder isso enquanto custa uma frase. E o melhor pedido a um assistente é "faça estes testes passarem".

## Cuidados que não mudam com a marca

1. **Permissão**: comece pedindo confirmação para cada comando. O Kiro tem regras por tipo de ação e uma caixa isolada para o terminal, que vem **desligada**.
2. **Credenciais**: nunca trabalhe com a chave de produção no mesmo terminal. Use um perfil só de leitura.
3. **Biblioteca inventada**: confira se o pacote sugerido existe e é o conhecido. Há gente que publica pacotes maliciosos com nomes que a IA costuma inventar.
4. **Revisão**: se você não consegue explicar o trecho, ele não entra.
5. **Texto de fora**: uma página ou um comentário lido pelo agente pode trazer [ordens escondidas](/conceitos/prompt-injection-direta-e-indireta).

## O seu código vai para onde

No plano gratuito e no individual, o conteúdo **pode** ser usado para melhorar o serviço, a menos que você recuse nas configurações. No plano de empresa, não é. O perfil de empresa fica em regiões como Norte da Virgínia ou Frankfurt: São Paulo não está na lista. Se o contrato do cliente proíbe o código de sair do país, resolva isso **antes** de instalar.

A cobrança é por pessoa, em créditos que cada pedido consome. Há um plano gratuito pequeno. Veja a tabela na página do Kiro, que muda com frequência.

Não usamos o Kiro nem o Q neste artigo. O programa do frete foi escrito à mão para mostrar o problema.

> [!atencao] Duzentas linhas aprovadas com um olhar
>
> O assistente entregou rápido, os testes que **ele mesmo** escreveu passaram, e a revisão foi um polegar para cima. Os testes conferiam o que o código fazia, e não o que deveria fazer. Escreva você os casos importantes, peça mudanças **pequenas** e leia os testes antes do código.
