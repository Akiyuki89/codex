> [!definicao]
>
> Uma **missão** (em inglês, *quest*) é uma sequência de etapas que o jogador cumpre: conversar, juntar três ferros, esperar a espada ficar pronta. O **motor de missões** acompanha todas ao mesmo tempo e sabe o que vem depois.

> [!analogia] A caça ao tesouro
>
> Cada bilhete diz só duas coisas: **o que fazer** e **onde está o próximo**. Quem organiza não corre atrás das crianças. Ele escreve os bilhetes, e a brincadeira anda sozinha. Trocar uma pista é trocar um papel, sem refazer a festa.

```animacao
caca-ao-tesouro-lua
```

## Uma missão por dentro

```lua missoes/ferreiro.lua
return {
  id = "ferreiro",
  titulo = "A espada do ferreiro",
  comeca = "conversa",
  etapas = {
    conversa = {
      roteiro = function(m)
        m.diga("Ferreiro", "Minha forja está fria. Preciso de três pedaços de ferro.")
        if m.pergunte("Você ajuda?", { "sim", "não" }) == "não" then
          m.diga("Ferreiro", "Volte quando quiser.")
          m.aguarde("falou", "ferreiro")
          return "conversa"
        end
        return "juntar"
      end,
    },
    juntar = {
      junte = { evento = "pegou", alvo = "ferro", quantos = 3 },
      depois = "entregar",
    },
    entregar = {
      roteiro = function(m)
        m.diga("Ferreiro", "Ouvi o tilintar daqui! Traga para mim.")
        m.aguarde("falou", "ferreiro")
        m.diga("Ferreiro", "Bom ferro. Volte quando a espada estiver pronta.")
        return "forjar"
      end,
    },
    forjar = { espere = 20, depois = "espada" },
    espada = {
      premio = { ouro = 50, espada = 1 },
      roteiro = function(m)
        m.diga("Ferreiro", "Aqui está. Cuidado com o fio.")
        return "fim"
      end,
    },
  },
}
```

Quem escreve isso pode ser a pessoa que cria a história, sem conhecer o motor. Há três tipos de etapa:

| Tipo | O que faz | Exemplo |
| --- | --- | --- |
| `junte` | Conta acontecimentos até chegar ao número | Pegar três ferros |
| `espere` | Deixa o tempo do jogo passar | A forja, por 20 segundos |
| `roteiro` | Roda uma conversa, linha por linha | O ferreiro falando |

Olhe a conversa. O `m.pergunte` pode levar meia hora para ser respondido, e o código continua parecendo uma receita, de cima para baixo. Quem faz isso funcionar é a **corrotina**.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| O jogo trava | Uma missão com laço infinito congela a tela | Um vigia conta instruções e interrompe |
| Missão mal escrita | Um erro de digitação aparece depois de três horas de jogo | Conferência completa antes de alguém entrar |
| Salvar no meio da conversa | Uma corrotina não vai para o disco | Salvar a etapa, e recomeçar a etapa ao voltar |
| Trocar com gente dentro | O jogador fica numa etapa que não existe mais | A troca é recusada, com o motivo |
| Quadro lento | Oitenta mil missões perguntando “já posso?” | Ninguém pergunta: cada uma é avisada |

## As pastas

```arvore
missoes/
├── jogo.lua  # um jogo de texto que usa o motor
├── motor/
│   ├── motor.lua  # a fila e o tique
│   ├── etapas.lua  # a vida de uma missão em andamento
│   ├── missao.lua  # confere uma missão
│   ├── cercado.lua  # roda código sem confiar nele
│   ├── agenda.lua  # quem acorda quando
│   ├── troca.lua  # missão nova com o jogo aberto
│   ├── retrato.lua  # o que vai para o disco
│   └── salvar.lua  # os arquivos
├── missoes/
│   ├── ferreiro.lua
│   └── mina.lua
├── carga/
│   ├── ingenua.lua  # o jeito óbvio, para comparar
│   └── medir.lua
└── testes/
    └── testes.lua
```

## Experimente

Só é preciso a [Lua instalada](/conceitos/instalar-lua). Usamos a 5.5.1, e os testes também passam na 5.4.9.

```bash
mkdir -p salvos
lua jogo.lua ana
```

```text
missão pronta: ferreiro
missão pronta: mina
Jogo novo para ana (salvos/ana.salvo: No such file or directory)
Ferreiro: Minha forja está fria. Preciso de três pedaços de ferro.
Você ajuda? (sim / não)
```

Responda com `responder sim`, depois `pegar ferro` três vezes, `falar ferreiro` e `esperar 20`. Saia no meio com `sair`, rode de novo e veja que ela continua do lugar.

> [!nao] Escrever as missões dentro do motor
>
> Uma fileira de `if missao == "ferreiro"` funciona com três missões. Com trinta, ninguém mexe numa sem medo de quebrar outra. O motor não pode conhecer o nome de missão nenhuma.

> [!atencao] Lua dentro de um jogo
>
> Muitos jogos usam a LuaJIT ou o Luau, que seguem uma Lua mais antiga. O nosso cercado depende do `load` com ambiente, que chegou na 5.2, e do `//`, que chegou na 5.3. Nesses dois ele não roda sem adaptação, e não tentamos.
