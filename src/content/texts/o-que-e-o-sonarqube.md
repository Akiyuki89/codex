> [!definicao]
>
> **SonarQube** é um servidor de qualidade de código. Um programa chamado **scanner** lê o projeto e envia o resultado. O servidor guarda, compara com a análise anterior e mostra em uma página: quantos problemas há, onde estão e se a mudança **pode seguir**.

> [!analogia] A ficha da oficina
>
> O mecânico anota tudo em uma **ficha**: pneu, freio, óleo. Na revisão seguinte, ele abre a ficha anterior e vê o que piorou. Sem ela, cada visita começa do zero, e ninguém sabe se o carro está **melhorando ou caindo aos pedaços**. No fim da ficha há um carimbo só: liberado ou não.

```animacao
ficha-da-oficina-sonar
```

## As três peças

```arvore
SonarQube
├── Scanner (roda onde o código está: seu computador ou o CI)
├── Servidor (guarda, calcula e mostra as páginas)
│   ├── Web (as telas e a API)
│   ├── Compute-Engine (processa cada relatório, em fila)
│   └── Elasticsearch (a busca das telas)
└── PostgreSQL (o banco de dados, com o histórico)
```

O código é lido pelo **scanner**. O servidor nunca entra no seu repositório por conta própria.

## O caminho de uma análise

**Do commit ao carimbo**

```fluxo
Você envia o código
O scanner lê os arquivos e aplica as regras
Ele manda um relatório para o servidor
O relatório entra em uma fila
O servidor compara com o passado e calcula as notas
O quality gate responde: passou ou não passou
```

Há um detalhe que confunde todo mundo: o scanner termina **antes** de o servidor acabar a conta. O resultado aparece alguns segundos depois.

## O que você vê

| Na tela | O que quer dizer |
| --- | --- |
| Issues | Os problemas, com arquivo e linha |
| Ratings | Notas de A a E |
| Coverage | Quanto do código os testes visitaram |
| Duplications | Quanto foi copiado e colado |
| Quality Gate | O carimbo final |
| New Code | Só o que mudou há pouco |

Cada problema abre com três textos: por que aquilo é ruim, como corrigir e onde ler mais.

## Em que ele difere de um linter

| | Linter, como o ESLint | SonarQube |
| --- | --- | --- |
| Onde roda | No editor e no terminal | Scanner + servidor |
| Linguagens | Uma família | Dezenas, na mesma tela |
| Memória | Nenhuma: cada rodada é nova | Histórico de cada projeto |
| Resposta | Lista de avisos | Lista, notas e um veredito |
| Peso | Segundos, sem servidor | Um servidor e um banco para cuidar |

Muitos times usam os dois. O linter conversa com você enquanto digita, e o SonarQube conversa com o **time** na entrega.

```ramos
Vale a pena para mim?
Um projeto pequeno, só meu -> Comece pelo linter
Um time e um projeto que vai durar -> Sim
Vários projetos em linguagens diferentes -> Sim, é onde ele mais ajuda
Não tenho quem cuide de um servidor -> Olhe a versão na nuvem
```

> [!nao] Sonar, SonarQube, Sonar o quê?
>
> A empresa se chama **Sonar** (antes, SonarSource). O produto instalado se chama **SonarQube Server**, com uma versão gratuita, a **Community Build**. O da nuvem, que era SonarCloud, agora é **SonarQube Cloud**. O do editor, que era SonarLint, virou **SonarQube for IDE**. Textos antigos usam os nomes antigos.

> [!atencao] A ficha e o carimbo
>
> O scanner anda por baixo do carro, o servidor guarda a ficha, e o quality gate carimba. O valor está em comparar a ficha de hoje com a de ontem.
